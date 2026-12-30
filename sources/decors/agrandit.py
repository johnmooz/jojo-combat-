# ESRGAN (poids MIT de UpscalerJS) exécuté par onnxruntime
import json,numpy as np,onnx,onnxruntime as ort,os
from onnx import helper as H,numpy_helper as NH,TensorProto as T
B='/tmp/up/node_modules/@upscalerjs/esrgan-thick/models/x4/'
def construit():
    m=json.load(open(B+'model.json'));t=m['modelTopology'];L=t.get('model_config',t)['config']['layers']
    raw=b''.join(open(B+p,'rb').read() for g in m['weightsManifest'] for p in g['paths']);W={};o=0
    for g in m['weightsManifest']:
        for w in g['weights']:
            n=int(np.prod(w['shape']));q=w.get('quantization')
            if q:
                dt=np.dtype(q['dtype']);a=np.frombuffer(raw,dt,n,o).astype(np.float32);o+=n*dt.itemsize
                if q['dtype']!='float16':a=a*q['scale']+q['min']
            else:a=np.frombuffer(raw,np.float32,n,o);o+=n*4
            W[w['name']]=a.reshape(w['shape'])
    N=[];I=[H.make_node]and[];beta=NH.from_array(np.array(.2,np.float32),'beta');I=[beta]
    for l in L:
        c=l['class_name'];n=l['name'];i=[x[0] for x in l['inbound_nodes'][0]] if l['inbound_nodes'] else []
        if c=='InputLayer':inp=n
        elif c=='Conv2D':
            k=[x for x in W if x.startswith(n+'/')];ker=[x for x in k if 'kernel' in x][0];bi=[x for x in k if 'bias' in x][0]
            I+=[NH.from_array(np.ascontiguousarray(W[ker].transpose(3,2,0,1)),n+'_k'),NH.from_array(np.ascontiguousarray(W[bi]),n+'_b')];s=W[ker].shape[0]//2
            N.append(H.make_node('Conv',[i[0],n+'_k',n+'_b'],[n],pads=[s]*4))
            assert l['config']['activation']=='linear'
        elif c=='Activation':N.append(H.make_node({'relu':'Relu'}[l['config']['activation']],i,[n]))
        elif c=='Concatenate':N.append(H.make_node('Concat',i,[n],axis=1))
        elif c=='Add':N.append(H.make_node('Sum',i,[n]))
        elif c=='MultiplyBeta':N.append(H.make_node('Mul',[i[0],'beta'],[n]))
        elif c.startswith('PixelShuffle'):N.append(H.make_node('DepthToSpace',i,[n],blocksize=4,mode='DCR'))
        der=n
    g=H.make_graph(N,'e',[H.make_tensor_value_info(inp,T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info(der,T.FLOAT,None)],I)
    onnx.save(H.make_model(g,opset_imports=[H.make_opsetid('',13)],ir_version=8),'/tmp/ph/esr.onnx')
if not os.path.exists('/tmp/ph/esr.onnx'):construit()
S=ort.InferenceSession('/tmp/ph/esr.onnx',providers=['CPUExecutionProvider']);IN=S.get_inputs()[0].name
def x4(im,p=160,m=10):# im float RGB 0..1
    h,w,_=im.shape;O=np.zeros((h*4,w*4,3),np.float32);q=np.pad(im,((m,m),(m,m),(0,0)),'reflect')
    for y in range(0,h,p):
        for x in range(0,w,p):
            b=q[y:y+min(p,h-y)+2*m,x:x+min(p,w-x)+2*m];r=S.run(None,{IN:b.transpose(2,0,1)[None].astype(np.float32)})[0][0].transpose(1,2,0)
            O[y*4:(y+b.shape[0]-2*m)*4,x*4:(x+b.shape[1]-2*m)*4]=r[m*4:-m*4,m*4:-m*4]
    return O.clip(0,1)
if __name__=='__main__':
    import cv2,time
    h=cv2.imread('/tmp/ph/hdr/shanghai_bund.hdr',-1)[430:590,1150:1350,::-1];h=h/np.median(h)*.2;l=(h/(1+h))**(1/2.2);t=time.time();r=x4(l);print(time.time()-t)
    a=cv2.resize(l,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);cv2.imwrite('/tmp/ph/t.png',(np.hstack([a,r])[...,::-1].clip(0,1)*255).astype(np.uint8))

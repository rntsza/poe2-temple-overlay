window.captureFrame = async function () {
  let stream;
  const video=document.createElement('video');
  try {
    stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:5},audio:false});
    video.srcObject=stream;
    video.muted=true;
    await video.play();
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('A janela não retornou uma imagem')),3500);
      video.requestVideoFrameCallback(()=>{clearTimeout(timer);resolve();});
    });
    if(!video.videoWidth||!video.videoHeight)throw new Error('Imagem vazia');
    const canvas=document.createElement('canvas');
    canvas.width=video.videoWidth;canvas.height=video.videoHeight;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(video,0,0);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let nonblack=0;
    for(let i=0;i<pixels.length;i+=256)if(pixels[i]+pixels[i+1]+pixels[i+2]>35)nonblack++;
    if(nonblack<10)throw new Error('Captura escura ou jogo minimizado. Use borderless.');
    return {image:canvas.toDataURL('image/png'),width:canvas.width,height:canvas.height};
  } catch(e){throw new Error((e.name||'Error')+': '+(e.message||String(e)));} finally {stream?.getTracks().forEach(track=>track.stop());video.srcObject=null;}
};


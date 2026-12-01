(function(){
  var r=document.getElementById('reader');
  if(!r) return;
  var folder=r.dataset.folder, count=parseInt(r.dataset.count,10)||0, ext=r.dataset.ext||'jpg';
  for(var i=1;i<=count;i++){
    var n=String(i).padStart(2,'0'), file=n+'.'+ext;
    var fig=document.createElement('figure');
    var img=new Image();
    img.src=folder+'/'+file; img.alt=r.dataset.alt+' '+i; img.loading=i<3?'eager':'lazy';
    img.onerror=(function(f,fg,im){return function(){
      var d=document.createElement('div'); d.className='missing tone';
      d.textContent=folder+'/'+f+' 파일을 올려 주세요';
      fg.replaceChild(d,im);
    }})(file,fig,img);
    var cap=document.createElement('figcaption'); cap.textContent='p.'+i;
    fig.appendChild(img); fig.appendChild(cap); r.appendChild(fig);
  }
})();

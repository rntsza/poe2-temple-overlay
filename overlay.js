temple.onMarkers(data=>{
  const root=document.getElementById('markers');
  root.replaceChildren(...data.map(m=>{
    const d=document.createElement('div');d.className='marker';d.style.left=(m.x*100)+'%';d.style.top=(m.y*100)+'%';
    const n=document.createElement('span');n.className='num';n.textContent=m.n;
    const label=document.createElement('span');label.className='label';label.textContent=m.cell+' '+m.name;
    d.append(n,label);return d;
  }));
});


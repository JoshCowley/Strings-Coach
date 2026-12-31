stage.classList.toggle('tall',inst.bowed||inst.id==='altosax');
loadBank(inst.id);
if(init3d()){scene.background=new THREE.Color(cssCol('--stage'));buildBoard();resize()}
demo();
}

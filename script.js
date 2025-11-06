const monthNames = ["JAN","FEB","MAR","APR","MEI","JUN","JUL","AGU","SEP","OKT","NOV","DES"];
const PREFIX = 'fyren_white_';
let rows = [];
let curY, curM;

const tbody = document.querySelector('#dataTable tbody');
const rbBeli = document.getElementById('rbBeli');
const rbJual = document.getElementById('rbJual');
const rbLaba = document.getElementById('rbLaba');
const rbJumlah = document.getElementById('rbJumlah');
const monthDisplay = document.getElementById('monthDisplay');

const fmt = n => 'Rp ' + (Number(n)||0).toLocaleString('id-ID');

function monthKey(y,m){return PREFIX+y+'_'+String(m+1).padStart(2,'0');}
function saveMonth(){localStorage.setItem(monthKey(curY,curM),JSON.stringify(rows));}
function loadMonth(y,m){
  const d = localStorage.getItem(monthKey(y,m));
  return d?JSON.parse(d):[];
}

function recalc(){
  let sb=0,sj=0,sl=0,sju=0;
  rows.forEach(r=>{
    sb+=+r.hargaBeli||0;
    sj+=+r.hargaJual||0;
    sl+=+r.laba||0;
    sju+=+r.jumlah||0;
  });
  document.getElementById('sumHargaBeli').textContent=fmt(sb);
  document.getElementById('sumHargaJual').textContent=fmt(sj);
  document.getElementById('sumLaba').textContent=fmt(sl);
  document.getElementById('sumJumlah').textContent=fmt(sju);
  rbBeli.textContent=fmt(sb);
  rbJual.textContent=fmt(sj);
  rbLaba.textContent=fmt(sl);
  rbJumlah.textContent=fmt(sju);
}

function render(){
  tbody.innerHTML='';
  rows.forEach((r,i)=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`
      <td>${i+1}</td><td>${r.date||''}</td><td>${r.product||''}</td><td>${r.qty||0}</td>
      <td class='number'>${fmt(r.hargaBeli)}</td>
      <td class='number'>${fmt(r.hargaJual)}</td>
      <td class='number'>${fmt(r.laba)}</td>
      <td class='number'>${fmt(r.jumlah)}</td>
      <td><button class='action-btn edit-btn' data-id='${r.id}'>Edit</button>
          <button class='action-btn del-btn' data-id='${r.id}'>Hapus</button></td>`;
    tbody.appendChild(tr);
  });
  recalc();
  attachRowListeners();
  monthDisplay.textContent=monthNames[curM]+' '+curY;
}

function attachRowListeners(){
  document.querySelectorAll('.del-btn').forEach(btn=>btn.onclick=()=>{
    const id=btn.dataset.id;
    rows=rows.filter(r=>r.id!==id);
    saveMonth();render();
  });
  document.querySelectorAll('.edit-btn').forEach(btn=>btn.onclick=()=>openEdit(btn.dataset.id));
}

document.getElementById('btnAddRow').onclick=()=>{
  const id=Date.now().toString(36);
  rows.push({id,date:'',product:'',qty:0,hargaBeli:0,hargaJual:0,laba:0,jumlah:0});
  saveMonth();render();openEdit(id);
};

// Modal logic
const overlay=document.getElementById('overlay');
let editingId=null;
function openEdit(id){
  const r=rows.find(x=>x.id===id);
  if(!r)return;
  editingId=id;
  m_date.value=r.date||'';
  m_product.value=r.product||'';
  m_qty.value=r.qty||0;
  m_hb.value=r.hargaBeli||0;
  m_hj.value=r.hargaJual||0;
  m_laba.value=r.laba||0;
  m_jumlah.value=r.jumlah||0;
  overlay.style.display='flex';
}
saveModal.onclick=()=>{
  const r=rows.find(x=>x.id===editingId);
  if(!r)return;
  r.date=m_date.value;
  r.product=m_product.value;
  r.qty=+m_qty.value||0;
  r.hargaBeli=+m_hb.value||0;
  r.hargaJual=+m_hj.value||0;
  r.laba=+m_laba.value||0;
  r.jumlah=+m_jumlah.value||0;
  overlay.style.display='none';
  saveMonth();render();
};
cancelModal.onclick=()=>overlay.style.display='none';
overlay.onclick=e=>{if(e.target===overlay)overlay.style.display='none';};

// Month nav
document.getElementById('prevMonth').onclick=()=>{
  saveMonth();
  let y=curY,m=curM-1;if(m<0){m=11;y--;}loadSet(y,m);
};
document.getElementById('nextMonth').onclick=()=>{
  saveMonth();
  let y=curY,m=curM+1;if(m>11){m=0;y++;}loadSet(y,m);
};
function loadSet(y,m){curY=y;curM=m;rows=loadMonth(y,m);render();}

// Mode toggle
document.getElementById('modeToggle').onclick=()=>{
  document.body.classList.toggle('mobile');
};

// Init
(()=>{
  const n=new Date();curY=n.getFullYear();curM=n.getMonth();
  rows=loadMonth(curY,curM);
  render();
})();

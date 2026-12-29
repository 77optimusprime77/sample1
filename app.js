const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>'₹'+n.toFixed(2);
const CATS=['All','Coffee & Tea','Cold Drinks','Pastries','Sandwiches','Desserts'];
const ADD={c:[['Oat milk',40],['Almond milk',45],['Extra espresso shot',50],['Caramel syrup',30],['Whipped cream',25]],
s:[['Extra cheese',35],['Avocado',60],['Toasted garlic bread',40]],
d:[['Vanilla ice cream scoop',50],['Chocolate drizzle',25],['Fresh berries',40]]};
// [emoji, name, description, price, category index, add-on group]
const MENU=[
['☕','Cappuccino','Double shot under a thick cap of foam',160,1,'c'],
['🥛','Café latte','Smooth espresso with steamed milk',170,1,'c'],
['☕','Filter coffee','South Indian decoction, frothed hot',90,1,'c'],
['🍵','Masala chai','Ginger and cardamom, slow simmered',70,1],
['🧊','Cold brew','Steeped 16 hours, poured over ice',180,2,'c'],
['🍹','Peach iced tea','Black tea with ripe peach',140,2],
['🥭','Mango smoothie','Mango and yoghurt, blended thick',190,2],
['🥐','Butter croissant','Flaky layers, baked each morning',120,3],
['🧁','Blueberry muffin','Soft crumb, bursting berries',110,3],
['🍥','Cinnamon roll','Warm spiral with vanilla glaze',150,3,'d'],
['🥪','Grilled cheese','Cheddar and mozzarella on sourdough',180,4,'s'],
['🥪','Paneer tikka sandwich','Smoky paneer with mint chutney',220,4,'s'],
['🥖','Chicken pesto panini','Basil pesto, pressed till crisp',260,4,'s'],
['🍫','Fudge brownie','Dense, dark and gooey',140,5,'d'],
['🍰','Baked cheesecake','Creamy slice on a biscuit base',240,5,'d'],
['🧇','Belgian waffle','Crisp outside, fluffy inside',200,5,'d']];
let cart=[],cat=0,tip=0,customer='',last=null,busy=false,bumped;

function menu(){
  const q=$('#q').value.trim().toLowerCase();
  const list=MENU.map((m,i)=>[m,i]).filter(([m])=>(!cat||m[4]===cat)&&(m[1]+' '+m[2]).toLowerCase().includes(q));
  $('#tabs').innerHTML=CATS.map((c,i)=>`<button data-cat="${i}" class="${i===cat?'on':''}">${esc(c)}</button>`).join('');
  const g=$('#grid');
  g.innerHTML=list.map(([m,i])=>`<article class="item"><div class="pic">${m[0]}</div><h3>${m[1]}</h3><p>${m[2]}</p><div class="row"><b>₹${m[3]}</b><button class="main" data-add="${i}">${m[5]?'+ Customize':'Add'}</button></div></article>`).join('')||'<p>No items match. Try another search or tab.</p>';
  g.classList.remove('fade');void g.offsetWidth;g.classList.add('fade');
}
function totals(items){
  const sub=items.reduce((a,l)=>a+l.price*l.qty,0),gst=Math.round(sub*5)/100,t=Math.round(sub*tip)/100;
  return {sub,gst,tip:t,total:sub+gst+t};
}
const sums=(t,p)=>`<div class="row sum"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="row sum"><span>GST 5%</span><span>${money(t.gst)}</span></div><div class="row sum"><span>Tip ${p}%</span><span>${money(t.tip)}</span></div><div class="row sum"><h3>Grand total</h3><h3>${money(t.total)}</h3></div>`;
function bill(){
  const t=totals(cart),n=cart.reduce((a,l)=>a+l.qty,0);
  $('#bill').innerHTML='<h2>Your order</h2>'+(cart.length?cart.map((l,i)=>`<div class="line ${i===bumped?'pop':''}"><div class="row"><b>${l.name}</b><span>${money(l.price*l.qty)}</span></div><small>${l.adds.map(a=>a[0]+' +₹'+a[1]).join(', ')}${l.note?'<br>Note: '+esc(l.note):''}</small><div class="row qty"><span><button data-q="${i},-1" aria-label="Fewer">−</button> <b>${l.qty}</b> <button data-q="${i},1" aria-label="More">+</button></span><button data-del="${i}">Remove</button></div></div>`).join('')
  +`<p>Add a tip<br>${[0,5,10].map(p=>`<button data-tip="${p}" class="${p===tip?'on':''}">${p}%</button>`).join(' ')}</p>${sums(t,tip)}`
  :'<p style="text-align:center">☕<br>Your tray is empty.<br><small>Add something from the menu.</small></p>')
  +`<button class="main wide" data-pay ${cart.length?'':'disabled'}>Proceed to Payment</button>`
  +(cart.length||last?'<button class="wide" data-dl>Download Bill</button>':'');
  $('#bar').textContent=`View bill: ${n} item${n===1?'':'s'}, ${money(t.total)}`;
  bumped=-1;
}
const dlg=$('#dlg');
function open(html){dlg.classList.remove('closing');dlg.innerHTML=html;if(!dlg.open)dlg.showModal();}
function close(){if(busy)return;dlg.classList.add('closing');setTimeout(()=>{dlg.close();dlg.classList.remove('closing')},200);}
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
const head=t=>`<div class="row"><h2>${t}</h2><button data-x aria-label="Close">✕</button></div>`;

function addItem(i,adds,note){
  const m=MENU[i],key=i+JSON.stringify([adds,note]);
  let k=cart.findIndex(l=>l.key===key);
  if(k<0)k=cart.push({key,name:m[1],price:m[3]+adds.reduce((a,x)=>a+x[1],0),adds,note,qty:0})-1;
  cart[k].qty++;bumped=k;bill();
}
function custom(i){
  const m=MENU[i];
  open(head(m[0]+' '+m[1])+ADD[m[5]].map((a,j)=>`<label class="opt"><input type="checkbox" value="${j}">${a[0]} (+₹${a[1]})</label>`).join('')
  +`<p><input id="note" maxlength="80" placeholder="Special note, e.g. less sugar" aria-label="Special note"></p><button class="main wide" id="ok">Add to Order: ₹${m[3]}</button>`);
  const picked=()=>[...dlg.querySelectorAll(':checked')].map(c=>ADD[m[5]][c.value]);
  dlg.onchange=()=>{const b=$('#ok');if(b)b.textContent='Add to Order: ₹'+picked().reduce((a,x)=>a+x[1],m[3])};
  $('#ok').onclick=()=>{addItem(i,picked(),$('#note').value.trim());close()};
}
let method='UPI';
function pay(){
  const fields={UPI:'<div class="qr" role="img" aria-label="Placeholder QR code"></div><input id="upi" placeholder="name@bank" aria-label="UPI ID">',
  Card:'<input id="num" inputmode="numeric" maxlength="19" placeholder="Card number" aria-label="Card number"><div class="row"><input id="exp" maxlength="5" placeholder="MM/YY" aria-label="Expiry"><input id="cvv" type="password" inputmode="numeric" maxlength="3" placeholder="CVV" aria-label="CVV"></div>',
  Cash:'<p>Pay at the counter or your table when the order arrives.</p>'};
  open(head('Pay '+money(totals(cart).total))+'<small>Demo payment. No money moves, so don’t enter real card or UPI details.</small><div class="stack">'
  +`<input id="who" maxlength="40" placeholder="Your name (optional)" aria-label="Your name" value="${esc(customer)}"><div>${['UPI','Card','Cash'].map(x=>`<button data-m="${x}" class="${x===method?'on':''}">${x==='Card'?'Credit / Debit Card':x==='Cash'?'Cash':x}</button>`).join(' ')}</div><div class="stack fade">${fields[method]}</div></div><div id="err" role="alert"></div><button class="main wide" id="go">Pay Now</button>`);
  $('#who').oninput=e=>customer=e.target.value;
  if(method==='Card'){
    $('#num').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,16).replace(/(.{4})(?=.)/g,'$1 ');
    $('#exp').oninput=e=>{if(e.inputType!=='deleteContentBackward')e.target.value=e.target.value.replace(/\D/g,'').slice(0,4).replace(/^(\d\d)/,'$1/')};
  }
  $('#go').onclick=()=>{
    let err='';
    if(method==='UPI'&&!/^[\w.-]{2,}@[a-z]{2,}$/i.test($('#upi').value.trim()))err='Enter a UPI ID like name@bank.';
    if(method==='Card'){
      const x=/^(0[1-9]|1[0-2])\/(\d\d)$/.exec($('#exp').value);
      if($('#num').value.replace(/ /g,'').length!==16)err='Enter all 16 card digits.';
      else if(!x||new Date(2000+ +x[2],+x[1])<=new Date())err='Enter a future expiry date as MM/YY.';
      else if(!/^\d{3}$/.test($('#cvv').value))err='Enter the 3-digit CVV.';
    }
    if(err)return $('#err').textContent=err;
    busy=true;open('<div class="spin"></div><p class="done">Processing your order…</p>');
    setTimeout(confirmOrder,1600);
  };
}
function confirmOrder(){
  busy=false;
  last={id:'PB-'+Date.now().toString().slice(-6),when:new Date(),items:cart,tip,name:customer.trim(),method,t:totals(cart)};
  cart=[];bill();
  open(`<div class="done fade"><b>✅</b><h2>Order confirmed</h2><p>Order ID <b>${last.id}</b><br>Ready in about ${10+last.items.length*2} minutes<br><small>${last.when.toLocaleString('en-IN')}</small></p></div>${sums(last.t,last.tip)}<button class="main wide" data-dl>Download Bill</button><button class="wide" data-x>Back to menu</button>`);
}
async function download(){
  const o=cart.length?{id:'Not ordered yet',when:new Date(),items:cart,tip,name:customer.trim(),t:totals(cart)}:last;
  const r=(a,b)=>a.padEnd(26)+b.padStart(12);
  const text=['PEACH & BEAN CAFE',o.when.toLocaleString('en-IN'),'Order ID: '+o.id,o.name?'Customer: '+o.name:'',o.method?'Payment: '+o.method+' (demo)':'Unpaid estimate','-'.repeat(38),
  ...o.items.flatMap(l=>[l.name,r(`  ${l.qty} x Rs ${l.price}`,'Rs '+(l.qty*l.price).toFixed(2)),...l.adds.map(a=>`    + ${a[0]} (Rs ${a[1]})`),...(l.note?['    Note: '+l.note]:[])]),
  '-'.repeat(38),r('Subtotal','Rs '+o.t.sub.toFixed(2)),r('GST 5%','Rs '+o.t.gst.toFixed(2)),r(`Tip ${o.tip}%`,'Rs '+o.t.tip.toFixed(2)),r('GRAND TOTAL','Rs '+o.t.total.toFixed(2)),'','Thank you for visiting!'].filter((x,i)=>x||i>5).join('\n');
  const filename=`peach-and-bean-${cart.length?'estimate':o.id}.txt`;
  try{
    if(window.claude&&claude.use){
      const d=await claude.use('downloads');
      if(d)await d.save({filename,data:text});else alertLine('Downloads aren’t available in this view.');
    }else{
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=filename;a.click();
    }
  }catch(e){alertLine('The bill wasn’t saved. Tap Download Bill to try again.')}
}
function alertLine(m){const p=document.createElement('p');p.textContent=m;p.setAttribute('role','alert');(dlg.open?dlg:$('#bill')).append(p)}

document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.cat){cat=+d.cat;menu()}
  else if(d.add){MENU[d.add][5]?custom(+d.add):addItem(+d.add,[],'')}
  else if(d.q){const [i,s]=d.q.split(',').map(Number);cart[i].qty+=s;if(!cart[i].qty)cart.splice(i,1);else bumped=i;bill()}
  else if(d.del){cart.splice(d.del,1);bill()}
  else if(d.tip){tip=+d.tip;bill()}
  else if('pay' in d)pay();
  else if(d.m){method=d.m;pay()}
  else if('x' in d)close();
  else if('dl' in d)download();
  else if(b.id==='bar')$('#bill').scrollIntoView({behavior:'smooth'});
});
$('#q').oninput=menu;
menu();bill();

const defaultProducts = [
 {id:1,name:"سيروم ترطيب الوجه",category:"العناية بالبشرة",price:89,symbol:"🧴",tag:"الأكثر طلباً"},
 {id:2,name:"كريم ترطيب البشرة",category:"العناية بالبشرة",price:75,symbol:"🫙",tag:"اختيارنا"},
 {id:3,name:"واقي الشمس",category:"العناية بالبشرة",price:99,symbol:"☀️",tag:"ضروري يومياً"},
 {id:4,name:"أحمر شفاه",category:"المكياج",price:59,symbol:"💄",tag:"جديد"},
 {id:5,name:"ماسكارا للرموش",category:"المكياج",price:69,symbol:"🖤",tag:"الأكثر طلباً"},
 {id:6,name:"لوحة ظلال العيون",category:"المكياج",price:119,symbol:"🎨",tag:"مميز"},
 {id:7,name:"زيت العناية بالشعر",category:"العناية بالشعر",price:79,symbol:"🌿",tag:"عناية"},
 {id:8,name:"عطر نسائي",category:"العطور",price:149,symbol:"🌸",tag:"رائحة مميزة"}
];
let products = JSON.parse(localStorage.getItem("maryam_products") || "null") || defaultProducts;
if (products.some(p => ["إلكترونيات","إكسسوارات","المنزل"].includes(p.category))) {
 products = defaultProducts;
 localStorage.setItem("maryam_products", JSON.stringify(products));
}
let cart = JSON.parse(localStorage.getItem("maryam_cart") || "[]");
let category = "الكل";
const $ = id => document.getElementById(id);
const money = n => `${n.toLocaleString("fr-MA")} د.م`;
function saveCart(){localStorage.setItem("maryam_cart",JSON.stringify(cart));renderCart()}
function renderProducts(){
 const q=$("searchInput").value.trim().toLowerCase();
 const shown=products.filter(p=>(category==="الكل"||p.category===category)&&(`${p.name} ${p.category}`).toLowerCase().includes(q));
 $("productGrid").innerHTML=shown.length?shown.map(p=>`<article class="product-card"><div class="product-art"><span class="art-label">${p.tag}</span><span class="art-symbol">${p.symbol}</span></div><div class="product-info"><span class="product-category">${p.category}</span><h3>${p.name}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}" aria-label="أضف ${p.name} إلى السلة">+</button></div></div></article>`).join(""):`<p class="empty">لم يتم العثور على منتجات مطابقة.</p>`;
}
function renderCart(){
 const count=cart.reduce((s,i)=>s+i.qty,0),total=cart.reduce((s,i)=>s+i.price*i.qty,0);
 $("cartCount").textContent=count;$("cartTotal").textContent=money(total);
 const zone=$("deliveryZone")?.value||"";const fee=zone==="inside"?20:zone==="outside"?35:0;
 if($("checkoutSubtotal"))$("checkoutSubtotal").textContent=money(total);
 if($("deliveryFee"))$("deliveryFee").textContent=zone?money(fee):"اختر المنطقة";
 $("checkoutTotal").textContent=money(total+fee);
 $("cartItems").innerHTML=cart.length?cart.map(i=>`<div class="cart-row"><div><h4>${i.name}</h4><small>${money(i.price*i.qty)}</small><br><button class="remove-item" data-remove="${i.id}">حذف</button></div><div class="qty-controls"><button data-dec="${i.id}">−</button><b>${i.qty}</b><button data-inc="${i.id}">+</button></div></div>`).join(""):`<p class="empty">سلتك فارغة حالياً.</p>`;
 $("checkoutBtn").disabled=!cart.length;$("checkoutBtn").style.opacity=cart.length?1:.45;
}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
function openCart(){$("cartDrawer").classList.add("open");$("overlay").classList.add("show")}
function closePanels(){$("cartDrawer").classList.remove("open");$("checkoutModal").classList.remove("open");$("overlay").classList.remove("show")}
$("productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const p=products.find(x=>x.id===Number(b.dataset.add));const old=cart.find(x=>x.id===p.id);old?old.qty++:cart.push({...p,qty:1});saveCart();toast("تمت إضافة المنتج إلى السلة")});
$("cartItems").addEventListener("click",e=>{const id=Number((e.target.dataset.inc||e.target.dataset.dec||e.target.dataset.remove));if(!id)return;const item=cart.find(x=>x.id===id);if(e.target.dataset.inc)item.qty++;else if(e.target.dataset.dec)item.qty--;else item.qty=0;cart=cart.filter(x=>x.qty>0);saveCart()});
$("filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;category=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
$("searchInput").addEventListener("input",renderProducts);
$("searchToggle").addEventListener("click",()=>{$("searchInput").focus();$("searchBox").scrollIntoView({behavior:"smooth",block:"center"})});
$("cartToggle").addEventListener("click",openCart);$("cartClose").addEventListener("click",closePanels);$("overlay").addEventListener("click",closePanels);
$("checkoutBtn").addEventListener("click",()=>{if(!cart.length)return;$("checkoutModal").classList.add("open");$("cartDrawer").classList.remove("open");$("overlay").classList.add("show")});
$("checkoutClose").addEventListener("click",closePanels);
$("deliveryZone").addEventListener("change",renderCart);
$("menuToggle").addEventListener("click",()=>$("desktopNav").classList.toggle("open"));
$("checkoutForm").addEventListener("submit",e=>{
 e.preventDefault();$("formError").textContent="";
 if(!cart.length){$("formError").textContent="السلة فارغة.";return}
 const data=Object.fromEntries(new FormData(e.target).entries());
 if(!/^(\+212|0)[5-7][0-9]{8}$/.test(data.phone.replace(/\s/g,""))){$("formError").textContent="يرجى إدخال رقم هاتف مغربي صحيح.";return}
 const subtotal=cart.reduce((s,i)=>s+i.price*i.qty,0);
 const deliveryFee=data.deliveryZone==="inside"?20:data.deliveryZone==="outside"?35:0;
 if(!deliveryFee){$("formError").textContent="يرجى اختيار منطقة التوصيل.";return}
 const order={number:"MRY-"+Date.now().toString().slice(-8),date:new Date().toISOString(),customer:data,items:cart.map(({id,name,price,qty})=>({id,name,price,qty})),subtotal,deliveryFee,total:subtotal+deliveryFee,payment:"الدفع عند الاستلام"};
 const lines=[
  "طلب جديد من MARYAM STORE",
  "رقم الطلب: "+order.number,
  "الاسم: "+data.name,
  "هاتف الزبون: "+data.phone,
  "المدينة: "+data.city,
  "العنوان: "+data.address,
  "منطقة التوصيل: "+(data.deliveryZone==="inside"?"داخل الدار البيضاء":"خارج الدار البيضاء"),
  data.notes?"ملاحظات: "+data.notes:"",
  "المنتجات:",
  ...order.items.map(i=>`- ${i.name} × ${i.qty} = ${money(i.price*i.qty)}`),
  "مجموع المنتجات: "+money(order.subtotal),
  "مصاريف التوصيل: "+money(order.deliveryFee),
  "الإجمالي مع التوصيل: "+money(order.total),
  "طريقة الدفع: الدفع عند الاستلام"
 ].filter(Boolean);
 const whatsappUrl="https://wa.me/212710062850?text="+encodeURIComponent(lines.join("\n"));
 const whatsappLink=document.createElement("a");whatsappLink.href=whatsappUrl;whatsappLink.target="_blank";whatsappLink.rel="noopener noreferrer";document.body.appendChild(whatsappLink);whatsappLink.click();whatsappLink.remove();
 const orders=JSON.parse(localStorage.getItem("maryam_orders")||"[]");orders.push(order);localStorage.setItem("maryam_orders",JSON.stringify(orders));
 cart=[];saveCart();e.target.reset();closePanels();toast("تم تجهيز الطلب. أرسل الرسالة من WhatsApp لإتمامه.");
});
$("year").textContent=new Date().getFullYear();
renderProducts();renderCart();
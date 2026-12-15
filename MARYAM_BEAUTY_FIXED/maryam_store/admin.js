const $=id=>document.getElementById(id);
const money=n=>`${Number(n||0).toLocaleString("fr-MA")} د.م`;
const read=(key,fallback=[])=>JSON.parse(localStorage.getItem(key)||"null")||fallback;
let products=read("maryam_products",[
{id:1,name:"سيروم ترطيب الوجه",category:"العناية بالبشرة",price:89,symbol:"🧴",tag:"الأكثر طلباً"},
{id:2,name:"كريم ترطيب البشرة",category:"العناية بالبشرة",price:75,symbol:"🫙",tag:"اختيارنا"},
{id:3,name:"واقي الشمس",category:"العناية بالبشرة",price:99,symbol:"☀️",tag:"ضروري يومياً"},
{id:4,name:"أحمر شفاه",category:"المكياج",price:59,symbol:"💄",tag:"جديد"},
{id:5,name:"ماسكارا للرموش",category:"المكياج",price:69,symbol:"🖤",tag:"الأكثر طلباً"},
{id:6,name:"لوحة ظلال العيون",category:"المكياج",price:119,symbol:"🎨",tag:"مميز"},
{id:7,name:"زيت العناية بالشعر",category:"العناية بالشعر",price:79,symbol:"🌿",tag:"عناية"},
{id:8,name:"عطر نسائي",category:"العطور",price:149,symbol:"🌸",tag:"رائحة مميزة"}
]);
if(products.some(p=>["إلكترونيات","إكسسوارات","المنزل"].includes(p.category))) products=[
{id:1,name:"سيروم ترطيب الوجه",category:"العناية بالبشرة",price:89,symbol:"🧴",tag:"الأكثر طلباً"},
{id:2,name:"كريم ترطيب البشرة",category:"العناية بالبشرة",price:75,symbol:"🫙",tag:"اختيارنا"},
{id:3,name:"واقي الشمس",category:"العناية بالبشرة",price:99,symbol:"☀️",tag:"ضروري يومياً"},
{id:4,name:"أحمر شفاه",category:"المكياج",price:59,symbol:"💄",tag:"جديد"},
{id:5,name:"ماسكارا للرموش",category:"المكياج",price:69,symbol:"🖤",tag:"الأكثر طلباً"},
{id:6,name:"لوحة ظلال العيون",category:"المكياج",price:119,symbol:"🎨",tag:"مميز"},
{id:7,name:"زيت العناية بالشعر",category:"العناية بالشعر",price:79,symbol:"🌿",tag:"عناية"},
{id:8,name:"عطر نسائي",category:"العطور",price:149,symbol:"🌸",tag:"رائحة مميزة"}
];
let orders=read("maryam_orders",[]);
function persistProducts(){localStorage.setItem("maryam_products",JSON.stringify(products))}
function toast(msg){$("adminToast").textContent=msg;$("adminToast").classList.add("show");setTimeout(()=>$("adminToast").classList.remove("show"),2000)}
function render(){
 $("statProducts").textContent=products.length;$("statOrders").textContent=orders.length;
 $("statPending").textContent=orders.filter(o=>!o.status||o.status==="جديد").length;
 $("statRevenue").textContent=money(orders.reduce((s,o)=>s+Number(o.total||0),0));
 $("productsTable").innerHTML=products.length?products.map(p=>`<tr><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.category)}</td><td>${money(p.price)}</td><td><button class="table-action" data-edit="${p.id}">تعديل</button><button class="table-action danger" data-delete="${p.id}">حذف</button></td></tr>`).join(""):`<tr><td colspan="4" class="empty-cell">لا توجد منتجات.</td></tr>`;
 $("ordersTable").innerHTML=orders.length?[...orders].reverse().map(o=>`<tr><td>${escapeHtml(o.number||"—")}</td><td>${escapeHtml(o.customer?.name||"—")}</td><td>${escapeHtml(o.customer?.phone||"—")}</td><td>${escapeHtml(o.customer?.city||"—")}</td><td>${money(o.total)}</td><td><select class="status-select" data-status="${escapeHtml(o.number)}">${["جديد","قيد المعالجة","تم الشحن","تم التسليم","ملغي"].map(s=>`<option ${((o.status||"جديد")===s)?"selected":""}>${s}</option>`).join("")}</select></td><td><button class="table-action" data-order="${escapeHtml(o.number)}">عرض</button></td></tr>`).join(""):`<tr><td colspan="7" class="empty-cell">لا توجد طلبات محفوظة في هذا المتصفح حتى الآن.</td></tr>`;
}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function closeModals(){document.querySelectorAll(".admin-modal").forEach(x=>x.classList.remove("open"))}
function openProduct(p){
 $("productForm").reset();$("productForm").elements.id.value=p?.id||"";
 $("productForm").elements.name.value=p?.name||"";$("productForm").elements.category.value=p?.category||"العناية بالبشرة";
 $("productForm").elements.price.value=p?.price||"";$("productForm").elements.symbol.value=p?.symbol||"";
 $("productForm").elements.tag.value=p?.tag||"جديد";$("productModalTitle").textContent=p?"تعديل منتج":"إضافة منتج";
 $("productModal").classList.add("open");
}
$("addProductBtn").addEventListener("click",()=>openProduct(null));
$("productModalClose").addEventListener("click",closeModals);$("orderModalClose").addEventListener("click",closeModals);
$("productForm").addEventListener("submit",e=>{
 e.preventDefault();const f=new FormData(e.target),id=f.get("id");
 const item={id:id?Number(id):Date.now(),name:f.get("name").trim(),category:f.get("category"),price:Number(f.get("price")),symbol:f.get("symbol").trim()||"◇",tag:f.get("tag").trim()||"جديد"};
 if(id){products=products.map(p=>p.id===Number(id)?item:p)}else products.push(item);
 persistProducts();render();closeModals();toast("تم حفظ المنتج");
});
$("productsTable").addEventListener("click",e=>{
 const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
 if(edit){const p=products.find(x=>x.id===Number(edit.dataset.edit));if(p)openProduct(p)}
 if(del&&confirm("هل تريد حذف هذا المنتج؟")){products=products.filter(x=>x.id!==Number(del.dataset.delete));persistProducts();render();toast("تم حذف المنتج")}
});
$("ordersTable").addEventListener("change",e=>{
 if(!e.target.matches("[data-status]"))return;
 const o=orders.find(x=>x.number===e.target.dataset.status);if(o){o.status=e.target.value;localStorage.setItem("maryam_orders",JSON.stringify(orders));render();toast("تم تحديث حالة الطلب")}
});
$("ordersTable").addEventListener("click",e=>{
 const b=e.target.closest("[data-order]");if(!b)return;const o=orders.find(x=>x.number===b.dataset.order);if(!o)return;
 $("orderDetailContent").innerHTML=`<p>رقم الطلب: <b>${escapeHtml(o.number)}</b><br>الاسم: ${escapeHtml(o.customer?.name)}<br>الهاتف: ${escapeHtml(o.customer?.phone)}<br>المدينة: ${escapeHtml(o.customer?.city)}<br>العنوان: ${escapeHtml(o.customer?.address)}<br>ملاحظات: ${escapeHtml(o.customer?.notes||"—")}<br>طريقة الدفع: الدفع عند الاستلام</p><h3>المنتجات</h3>${(o.items||[]).map(i=>`<div class="order-item"><span>${escapeHtml(i.name)} × ${i.qty}</span><b>${money(i.price*i.qty)}</b></div>`).join("")}<div class="order-item"><b>الإجمالي</b><b>${money(o.total)}</b></div>`;
 $("orderModal").classList.add("open");
});
$("exportBtn").addEventListener("click",()=>{
 const rows=[["رقم الطلب","الاسم","الهاتف","المدينة","العنوان","الإجمالي","الحالة"],...orders.map(o=>[o.number,o.customer?.name,o.customer?.phone,o.customer?.city,o.customer?.address,o.total,o.status||"جديد"])];
 const csv="\ufeff"+rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
 const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="maryam-orders.csv";a.click();URL.revokeObjectURL(url);
});
render();
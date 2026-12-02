// 1) Create a Supabase project, then paste your Project URL and anon/public key below.
const SUPABASE_URL = "https://uuheorvmtuotmzzoeemj.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_mCMBISP2bXOr-Y__tQOlOg__F0qVu1e";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const categories = [
 {id:"Arrhythmia",title:"Arrhythmia",ar:"اضطرابات نظم القلب",desc:"اضطرابات سرعة أو انتظام ضربات القلب",icon:"⌁"},
 {id:"Ischemic Heart Disease",title:"Ischemic Heart Disease",ar:"أمراض القلب الإقفارية",desc:"مثل الذبحة الصدرية واحتشاء عضلة القلب",icon:"♥"},
 {id:"Heart Failure",title:"Heart Failure",ar:"قصور القلب",desc:"أنواع قصور عضلة القلب والتعامل معها",icon:"♡"},
 {id:"Valvular Heart Disease",title:"Valvular Heart Disease",ar:"أمراض صمامات القلب",desc:"أمراض الصمامات وتقييمها وعلاجها",icon:"◈"},
 {id:"Congenital Heart Disease",title:"Congenital Heart Disease",ar:"أمراض القلب الخلقية",desc:"العيوب الخلقية وتأثيرها القلبي",icon:"✚"},
 {id:"Other Cardiovascular Diseases",title:"Other Cardiovascular Diseases",ar:"أمراض القلب والأوعية الأخرى",desc:"موضوعات قلبية ووعائية متنوعة",icon:"⌖"}
];
const starterArrhythmias = [
 "Wolff-Parkinson-White Syndrome","Atrial Fibrillation","Atrial Flutter",
 "Supraventricular Tachycardia","AVNRT","AVRT","Ventricular Tachycardia",
 "Ventricular Fibrillation","Bradyarrhythmias","Long QT Syndrome"
];
let currentUser=null, isAdmin=false, authMode="login", currentCategory=null, currentDisease=null, articles=[];
const $=id=>document.getElementById(id);
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3000)}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderCategories(){
 $("categoryGrid").innerHTML=categories.map(c=>`<button class="category-card" data-category="${esc(c.id)}"><div class="category-symbol">${c.icon}</div><h3>${esc(c.title)}</h3><p>${esc(c.ar)} — ${esc(c.desc)}</p><span class="category-count">${articles.filter(a=>a.category===c.id).length} موضوع منشور ←</span></button>`).join("");
 document.querySelectorAll(".category-card").forEach(b=>b.onclick=()=>openCategory(b.dataset.category));
}
function updateStats(){
 $("articleCount").textContent=articles.length;
 $("diseaseCount").textContent=new Set(articles.map(a=>a.disease_name)).size;
}
function openCategory(category){
 currentCategory=category; const c=categories.find(x=>x.id===category);
 $("selectedCategoryLabel").textContent="CARDIOLOGY LIBRARY";
 $("selectedCategoryTitle").textContent=c?c.title:category;
 $("categoryGrid").classList.add("hidden");$("articlePanel").classList.add("hidden");$("searchResults").classList.add("hidden");$("diseasePanel").classList.remove("hidden");
 let names=[...new Set(articles.filter(a=>a.category===category).map(a=>a.disease_name))];
 if(category==="Arrhythmia") names=[...new Set([...starterArrhythmias,...names])];
 $("diseaseGrid").innerHTML=names.map(n=>`<button class="disease-card" data-disease="${esc(n)}"><div class="category-symbol">♥</div><h4>${esc(n)}</h4><p>${articles.filter(a=>a.category===category&&a.disease_name===n).length} topic(s) available</p></button>`).join("") || `<div class="empty-state">لا توجد أمراض مضافة في هذا القسم بعد. يمكنك تسجيل الدخول وإضافة أول مساهمة.</div>`;
 document.querySelectorAll(".disease-card").forEach(b=>b.onclick=()=>openDisease(category,b.dataset.disease));
}
function openDisease(category,disease){
 currentCategory=category;currentDisease=disease;
 const list=articles.filter(a=>a.category===category&&a.disease_name===disease);
 $("diseasePanel").classList.add("hidden");$("articlePanel").classList.remove("hidden");
 $("selectedDiseaseCategory").textContent=category.toUpperCase();
 $("selectedDiseaseTitle").textContent=disease;
 $("selectedDiseaseDescription").textContent=`${list.length} موضوع منشور في هذا المرض`;
 $("topicList").innerHTML=list.length?list.map((a,i)=>`<button class="topic-button ${i===0?"active":""}" data-id="${a.id}">${esc(a.topic)}</button>`).join(""):`<div class="empty-state">لم تتم إضافة محتوى منشور لهذا المرض بعد.</div>`;
 $("articleView").innerHTML=list.length?`<div class="empty-state">اختَر عنوانًا من القائمة لعرض محتواه.</div>`:`<div class="empty-state">كن أول من يضيف محتوى علميًا لهذا المرض.<br><button class="btn btn-primary" onclick="openContributionForCurrent()">إضافة محتوى</button></div>`;
 document.querySelectorAll(".topic-button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".topic-button").forEach(x=>x.classList.remove("active"));b.classList.add("active");showArticle(list.find(a=>String(a.id)===b.dataset.id))});
 if(list.length)showArticle(list[0]);
}
function showArticle(a){
 if(!a)return;
 const refs=(a.references_text||"").split(/\n|,/).map(x=>x.trim()).filter(Boolean);
 $("articleView").innerHTML=`<div class="eyebrow">${esc(a.category)}</div><h4>${esc(a.topic)}</h4><div class="article-body">${esc(a.content)}</div>${refs.length?`<div class="article-meta"><strong>References</strong><ul class="references">${refs.map(r=>`<li>${/^https?:\/\//i.test(r)?`<a href="${esc(r)}" target="_blank" rel="noopener">${esc(r)}</a>`:esc(r)}</li>`).join("")}</ul></div>`:""}<div class="article-meta">Contributor: ${esc(a.author_name||"Community contributor")} · Educational content</div>`;
}
function showCategories(){
 currentCategory=null;currentDisease=null;$("diseasePanel").classList.add("hidden");$("articlePanel").classList.add("hidden");$("searchResults").classList.add("hidden");$("categoryGrid").classList.remove("hidden");
}
function openContributionForCurrent(){
 if(!currentUser){$("authDialog").showModal();toast("سجّل الدخول أولًا لإضافة محتوى.");return}
 $("formCategory").value=currentCategory||"Arrhythmia";$("formDisease").value=currentDisease||"";$("contributionDialog").showModal();
}
window.openContributionForCurrent=openContributionForCurrent;
function openContribution(){if(!currentUser){$("authDialog").showModal();return}openContributionForCurrent()}
async function loadArticles(){
 if(!db){articles=[];renderCategories();updateStats();$("articleCount").textContent="—";$("diseaseCount").textContent="—";return}
 const {data,error}=await db.from("articles").select("*").eq("status","published").order("created_at",{ascending:false});
 if(error){console.error(error);toast("تعذر تحميل المحتوى. راجع إعدادات قاعدة البيانات.");return}
 articles=data||[];renderCategories();updateStats();
}
async function refreshUser(){
 if(!db)return;
 const {data}=await db.auth.getSession();currentUser=data.session?.user||null;
 if(currentUser){
  $("userLabel").textContent=currentUser.email;
  $("authButton").textContent="حسابي";
  const {data:p}=await db.from("profiles").select("is_admin").eq("id",currentUser.id).maybeSingle();
  isAdmin=!!p?.is_admin;
  if(isAdmin)$("authButton").textContent="إدارة الموقع";
 }else{$("userLabel").textContent="زائر";$("authButton").textContent="تسجيل الدخول";isAdmin=false}
}
function setAuthMode(mode){authMode=mode;$("authTitle").textContent=mode==="login"?"تسجيل الدخول":"إنشاء حساب جديد";$("authSubmit").textContent=mode==="login"?"دخول":"إنشاء الحساب";$("switchAuth").textContent=mode==="login"?"ليس لديك حساب؟ أنشئ حسابًا":"لديك حساب؟ سجّل الدخول";$("authMessage").textContent=""}
async function authSubmit(){
 if(!db){$("authMessage").textContent="أكمِل إعداد Supabase أولًا كما هو موضح في ملف README.";return}
 const email=$("authEmail").value.trim(),password=$("authPassword").value;
 $("authSubmit").disabled=true;
 let result=authMode==="login"?await db.auth.signInWithPassword({email,password}):await db.auth.signUp({email,password});
 $("authSubmit").disabled=false;
 if(result.error){$("authMessage").textContent=result.error.message;return}
 if(authMode==="signup"&&!result.data.session){$("authMessage").textContent="تم إنشاء الحساب. راجع بريدك الإلكتروني لتأكيده، ثم سجّل الدخول.";return}
 $("authDialog").close();await refreshUser();toast("تم تسجيل الدخول بنجاح.");
}
async function submitContribution(){
 if(!db){$("contributionMessage").textContent="أكمِل إعداد Supabase أولًا.";return}
 if(!currentUser){$("contributionDialog").close();$("authDialog").showModal();return}
 const payload={category:$("formCategory").value,disease_name:$("formDisease").value.trim(),topic:$("formTopic").value.trim(),content:$("formContent").value.trim(),references_text:$("formReferences").value.trim(),author_name:$("formAuthor").value.trim()||currentUser.email,author_id:currentUser.id,status:"pending"};
 if(!payload.disease_name||!payload.topic||!payload.content||!payload.references_text){$("contributionMessage").textContent="من فضلك أكمل كل الحقول المطلوبة والمراجع.";return}
 $("submitContribution").disabled=true;
 const {error}=await db.from("articles").insert(payload);
 $("submitContribution").disabled=false;
 if(error){$("contributionMessage").textContent=error.message;return}
 $("contributionForm").reset();$("contributionDialog").close();toast("وصلت مساهمتك للمراجعة. شكرًا لمشاركتك!");
}
async function showAdmin(){
 if(!db||!isAdmin)return;
 const {data,error}=await db.from("articles").select("*").eq("status","pending").order("created_at",{ascending:true});
 if(error){toast(error.message);return}
 $("pendingList").innerHTML=(data||[]).length?(data||[]).map(a=>`<div class="pending-item"><h4>${esc(a.disease_name)} — ${esc(a.topic)}</h4><small>${esc(a.category)} · ${esc(a.author_name||"")}</small><p>${esc(a.content)}</p><p><strong>References:</strong><br>${esc(a.references_text)}</p><div class="pending-actions"><button class="btn btn-primary" data-approve="${a.id}">اعتماد ونشر</button><button class="btn btn-danger" data-reject="${a.id}">رفض وحذف</button></div></div>`).join(""):"<p class='empty-state'>لا توجد مساهمات قيد المراجعة حاليًا.</p>";
 document.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>reviewArticle(b.dataset.approve,"published"));
 document.querySelectorAll("[data-reject]").forEach(b=>b.onclick=()=>reviewArticle(b.dataset.reject,"rejected"));
 $("adminDialog").showModal();
}
async function reviewArticle(id,status){
 const {error}=await db.from("articles").update({status}).eq("id",id);
 if(error){toast(error.message);return}
 toast(status==="published"?"تم نشر المساهمة.":"تم رفض المساهمة.");
 await showAdmin();await loadArticles();
}
async function searchContent(q){
 const query=q.trim().toLowerCase();if(!query){$("searchResults").classList.add("hidden");$("categoryGrid").classList.remove("hidden");return}
 const found=articles.filter(a=>[a.category,a.disease_name,a.topic,a.content].join(" ").toLowerCase().includes(query));
 $("categoryGrid").classList.add("hidden");$("diseasePanel").classList.add("hidden");$("articlePanel").classList.add("hidden");$("searchResults").classList.remove("hidden");
 $("searchResults").innerHTML=found.length?found.map(a=>`<div class="search-result" data-search-id="${a.id}"><strong>${esc(a.disease_name)} — ${esc(a.topic)}</strong><p>${esc(a.category)} · ${esc(a.content.slice(0,180))}...</p></div>`).join(""):"<div class='empty-state'>لا توجد نتائج منشورة مطابقة.</div>";
 document.querySelectorAll("[data-search-id]").forEach(b=>b.onclick=()=>{openDisease(found.find(a=>String(a.id)===b.dataset.searchId).category,found.find(a=>String(a.id)===b.dataset.searchId).disease_name);setTimeout(()=>{const a=found.find(a=>String(a.id)===b.dataset.searchId);const btn=[...document.querySelectorAll(".topic-button")].find(x=>x.dataset.id===String(a.id));if(btn)btn.click()},0)});
}
$("authButton").onclick=async()=>{if(!currentUser){setAuthMode("login");$("authDialog").showModal()}else if(isAdmin){await showAdmin()}else{if(confirm("هل تريد تسجيل الخروج؟")){await db.auth.signOut();await refreshUser();toast("تم تسجيل الخروج.")}}};
$("authSubmit").onclick=authSubmit;$("switchAuth").onclick=()=>setAuthMode(authMode==="login"?"signup":"login");
$("contributeButton").onclick=openContribution;$("contributeHero").onclick=openContribution;$("submitContribution").onclick=submitContribution;$("cancelContribution").onclick=()=>$("contributionDialog").close();
$("backCategories").onclick=showCategories;$("backDiseases").onclick=()=>{ $("articlePanel").classList.add("hidden");$("diseasePanel").classList.remove("hidden")};
$("searchInput").addEventListener("input",e=>searchContent(e.target.value));$("searchClear").onclick=()=>{$("searchInput").value="";searchContent("")};
$("closeAdmin").onclick=()=>$("adminDialog").close();$("homeLink").onclick=e=>{e.preventDefault();showCategories();window.scrollTo({top:0,behavior:"smooth"})};
(async function init(){
 if(!db){$("authButton").disabled=true;$("authButton").title="أكمِل إعداد Supabase في app.js";renderCategories();updateStats();$("articleCount").textContent="—";$("diseaseCount").textContent="—";toast("واجهة الموقع جاهزة. اربط قاعدة البيانات لتفعيل المشاركة.");return}
 await refreshUser();await loadArticles();
 db.auth.onAuthStateChange(async()=>{await refreshUser()});
})();

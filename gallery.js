(() => {
 const $ = id => document.getElementById(id);
 let selected = "beytullah";
 document.querySelectorAll(".profile").forEach(btn => btn.addEventListener("click", () => {
   selected = btn.dataset.person;
   document.querySelectorAll(".profile").forEach(b => b.classList.toggle("selected", b === btn));
 }));
 const msg = $("loginMessage");
 const configured = window.supabase && window.SUPABASE_URL && !window.SUPABASE_URL.includes("_BURAYA") &&
   window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.includes("_BURAYA");
 if (!configured) {
   $("enter").disabled = true;
   msg.textContent = "Bir sonraki adımda Supabase bağlantısını kuracağız. Şimdilik giriş devre dışı.";
   return;
 }
 const client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, {
   auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}
 });
 const bucket = "ortak-galeri";
 $("enter").onclick = async () => {
   const pin = $("pin").value.trim();
   if (!/^\d{8}$/.test(pin)) {msg.textContent="8 haneli doğum tarihi kodunu gir.";return;}
   msg.textContent="Doğrulanıyor...";
   // PIN doğrulaması istemciye gömülmez. Supabase Edge Function sunucu tarafında kontrol edecek.
   const {data,error} = await client.functions.invoke("gallery-login",{body:{profile:selected,pin}});
   if(error || !data?.access_token || !data?.refresh_token) {
     msg.textContent = error?.message || data?.error || "Giriş başarısız. Bilgileri kontrol et.";
     return;
   }
   const {error:sessionError} = await client.auth.setSession({access_token:data.access_token,refresh_token:data.refresh_token});
   if(sessionError){msg.textContent=sessionError.message;return;}
   $("pin").value="";await showGallery();
 };
 async function showGallery(){
   $("loginCard").classList.add("hidden");$("galleryArea").classList.remove("hidden");
   const {data:{user}}=await client.auth.getUser();$("who").textContent=(user?.user_metadata?.display_name||"Ortak hesabınız");
   await loadPhotos();
 }
 $("logout").onclick=async()=>{await client.auth.signOut();$("galleryArea").classList.add("hidden");$("loginCard").classList.remove("hidden");$("pin").value="";msg.textContent="Çıkış yapıldı.";};
 $("photoInput").onchange=async e=>{
   const files=[...e.target.files];const out=$("uploadMessage");
   for(const file of files){
     if(!file.type.startsWith("image/"))continue;
     out.textContent=file.name+" yükleniyor...";
     const {data:{user}}=await client.auth.getUser();
     const path=`${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
     const {error:upErr}=await client.storage.from(bucket).upload(path,file);
     if(upErr){out.textContent=upErr.message;continue;}
     const {error:dbErr}=await client.from("photos").insert({user_id:user.id,storage_path:path,file_name:file.name});
     if(dbErr)out.textContent=dbErr.message;
   }
   out.textContent="Fotoğraf yükleme tamamlandı.";e.target.value="";await loadPhotos();
 };
 async function loadPhotos(){
   const box=$("photos");box.innerHTML="<p class='muted'>Fotoğraflar yükleniyor...</p>";
   const {data,error}=await client.from("photos").select("*").order("created_at",{ascending:false});
   if(error){box.textContent=error.message;return;}
   box.innerHTML="";
   for(const item of data){
     const {data:signed,error:sErr}=await client.storage.from(bucket).createSignedUrl(item.storage_path,3600);
     if(sErr)continue;
     const fig=document.createElement("figure");fig.className="photo";
     const img=document.createElement("img");img.src=signed.signedUrl;img.alt=item.file_name;
     const cap=document.createElement("figcaption");cap.textContent=item.file_name;
     fig.append(img,cap);box.append(fig);
   }
   if(!data.length)box.innerHTML="<p class='muted'>Henüz fotoğraf yok. İlk fotoğrafı siz ekleyin.</p>";
 }
})();

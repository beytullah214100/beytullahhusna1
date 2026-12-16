(() => {
 const $ = id => document.getElementById(id);
 const authBox = document.querySelector(".auth");
 const area = $("galleryArea");
 const msg = $("authMessage");
 if (!window.supabase || !window.SUPABASE_URL || window.SUPABASE_URL.includes("BURAYA") ||
     !window.SUPABASE_ANON_KEY || window.SUPABASE_ANON_KEY.includes("BURAYA")) {
   msg.textContent = "Galeriyi iki telefonda ortak kullanmak için Supabase bağlantısını henüz kurmadık. Önce ücretsiz Supabase projesini oluşturacağız.";
   $("login").disabled = $("signup").disabled = true;
   return;
 }
 const client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
 const bucket = "ortak-galeri";
 async function showSession() {
   const {data:{session}} = await client.auth.getSession();
   if(session){authBox.classList.add("hidden");area.classList.remove("hidden");$("who").textContent=session.user.email;await loadPhotos();}
   else {authBox.classList.remove("hidden");area.classList.add("hidden");}
 }
 $("signup").onclick = async () => {
   msg.textContent = "Hesap oluşturuluyor...";
   const {error} = await client.auth.signUp({email:$("email").value.trim(),password:$("password").value});
   msg.textContent = error ? error.message : "Hesap oluşturuldu. E-posta doğrulaması istenirse gelen kutunu kontrol et.";
 };
 $("login").onclick = async () => {
   msg.textContent = "Giriş yapılıyor...";
   const {error} = await client.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
   msg.textContent = error ? error.message : "";
   if(!error) await showSession();
 };
 $("logout").onclick = async () => {await client.auth.signOut();await showSession();};
 $("photoInput").onchange = async e => {
   const files = [...e.target.files];
   const out = $("uploadMessage");
   for(const file of files){
     if(!file.type.startsWith("image/")) continue;
     out.textContent = file.name + " yükleniyor...";
     const {data:{user}} = await client.auth.getUser();
     const path = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
     const {error:upErr} = await client.storage.from(bucket).upload(path,file,{upsert:false});
     if(upErr){out.textContent = upErr.message;continue;}
     const {error:dbErr} = await client.from("photos").insert({user_id:user.id,storage_path:path,file_name:file.name});
     if(dbErr){out.textContent = dbErr.message;continue;}
   }
   out.textContent = "Yükleme tamamlandı.";
   e.target.value = "";
   await loadPhotos();
 };
 async function loadPhotos(){
   const box = $("photos");box.innerHTML = "<p class='muted'>Fotoğraflar yükleniyor...</p>";
   const {data,error} = await client.from("photos").select("*").order("created_at",{ascending:false});
   if(error){box.textContent=error.message;return;}
   box.innerHTML = "";
   for(const item of data){
     const {data:signed,error:sErr} = await client.storage.from(bucket).createSignedUrl(item.storage_path,3600);
     if(sErr) continue;
     const figure=document.createElement("figure");figure.className="photo";
     const img=document.createElement("img");img.src=signed.signedUrl;img.alt=item.file_name;
     const cap=document.createElement("figcaption");cap.textContent=item.file_name;
     figure.append(img,cap);box.append(figure);
   }
   if(!data.length) box.innerHTML="<p class='muted'>Henüz fotoğraf eklenmemiş. İlk anınızı yükleyin.</p>";
 }
 client.auth.onAuthStateChange(()=>showSession());
 showSession();
})();
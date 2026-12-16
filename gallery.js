(() => {
const $=id=>document.getElementById(id),client=window.supabaseClient,bucket="ortak-galeri";
if(!client){$("guardMessage").textContent="Supabase bağlantısı henüz yapılmadı.";return;}
(async()=>{
 const {data:{session}}=await client.auth.getSession();
 if(!session){location.replace("index.html");return;}
 $("guardMessage").classList.add("hidden");$("galleryArea").classList.remove("hidden");
 $("who").textContent=session.user.user_metadata?.display_name||session.user.email;
 await load();
})();
$("logout").onclick=async()=>{await client.auth.signOut();location.replace("index.html");};
$("photoInput").onchange=async e=>{
 const files=[...e.target.files],out=$("uploadMessage");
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
 out.textContent="Yükleme tamamlandı.";e.target.value="";await load();
};
async function load(){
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
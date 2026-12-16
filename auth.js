(() => {
const $=id=>document.getElementById(id);
const client=window.supabaseClient;
let profile="beytullah";
document.querySelectorAll(".profile").forEach(b=>b.addEventListener("click",()=>{
 profile=b.dataset.profile;
 document.querySelectorAll(".profile").forEach(x=>x.classList.toggle("selected",x===b));
}));
function showHome(user){
 $("loginScreen").classList.add("hidden");$("homeScreen").classList.remove("hidden");
 $("welcome").textContent=(user?.user_metadata?.display_name|| (profile==="husna"?"Hüsna":"Beytullah"))+" olarak giriş yaptın.";
}
if(!client){
 $("loginMessage").textContent="Önce Supabase projesini oluşturup bağlantı bilgilerini eklemeliyiz.";
 $("loginButton").disabled=true;return;
}
(async()=>{
 const {data:{session}}=await client.auth.getSession();
 if(session){showHome(session.user);}
})();
$("loginButton").onclick=async()=>{
 const pin=$("pin").value.trim();
 if(!/^\d{8}$/.test(pin)){ $("loginMessage").textContent="8 haneli kodu gir.";return; }
 $("loginMessage").textContent="Giriş kontrol ediliyor...";
 // Bu iki e-posta Supabase Auth panelinde oluşturulacak; şifreler Supabase'de saklanır.
 const email=profile==="husna"?"husna@husnabeytullah.com":"beytullah@husnabeytullah.com";
 const {data,error}=await client.auth.signInWithPassword({email,password:pin});
 $("pin").value="";
 if(error){$("loginMessage").textContent="Kod doğru değil veya hesap henüz kurulmadı.";return;}
 showHome(data.user);
};
$("logout").onclick=async()=>{await client.auth.signOut();location.reload();};
})();
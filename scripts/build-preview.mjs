import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import worker from '../src/index.js';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const origin='https://bison-preview.test';
const files=['space-regular.woff','space-bold.woff','peyda-regular.woff','peyda-black.woff','logo-green.png'];
const data={};
for(const name of files){
 const bytes=await fs.readFile(path.join(root,'public','assets',name));
 const type=name.endsWith('.woff')?'font/woff':'image/png';
 data[name]='data:'+type+';base64,'+bytes.toString('base64');
}
const pages={};
for(const locale of ['fa','en']){
 const response=await worker.fetch(new Request(origin+'/?lang='+locale),{});
 let markup=await response.text();
 // Preview is an honest static demonstration; never sends personal information.
 markup=markup.replace(/<script>[\s\S]*?<\/script>/,'')
 .replace(/href="\/\?lang=(fa|en)"/g,'href="#lang-$1"')
 .replace(/<p class="privacy" id="privacy">[\s\S]*?<\/p>/,locale==='fa'
 ? '<p class="privacy" id="privacy">پیش‌نمایش؛ شماره‌ها ذخیره نمی‌شوند و پیامکی ارسال نمی‌شود.</p>'
 : '<p class="privacy" id="privacy">Preview only; no SMS is sent and no numbers are stored.</p>');
 pages[locale]=markup;
}
const head=pages.fa.split('<head>')[1].split('</head>')[0];
const fa=pages.fa.split('<body>')[1].split('</body>')[0];
const en=pages.en.split('<body>')[1].split('</body>')[0];
const script=`<script>
let lang='fa';
const labels={
 fa:{continue:'ادامه',invalid:'لطفاً یک شماره موبایل معتبر وارد کنید.',consent:'برای اطلاع‌رسانی رضایت خود را تأیید کنید.',title:'کد تأیید',desc:'کد ۶ رقمی را وارد کنید.',wrong:'کد آزمایشی صحیح نیست. از ۱۲۳۴۵۶ استفاده کنید.',ok:'پیش‌نمایش تکمیل شد؛ شماره‌ای ذخیره نشده است.'},
 en:{continue:'Continue',invalid:'Please enter a valid mobile number.',consent:'Please agree to receive launch updates.',title:'Verification code',desc:'Enter the six-digit code.',wrong:'Incorrect test code. Use 123456.',ok:'Preview completed; your number has not been saved.'}
};
function latinDigits(v){return v.replace(/[۰-۹]/g,s=>"۰۱۲۳۴۵۶۷۸۹".indexOf(s)).replace(/[٠-٩]/g,s=>"٠١٢٣٤٥٦٧٨٩".indexOf(s))}
function normalize(v){return latinDigits(v).replace(/[\\s()\\-]/g,'').trim()}
function setup(){
 document.querySelectorAll('a[href^="#lang-"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const next=a.getAttribute('href').slice(6);if(next!==lang){lang=next;render();}}));
 const $=id=>document.getElementById(id);
 const form=$('waitlist'),number=$('mobile'),consent=$('consent'),result=$('result'),numberStep=$('mobile-step'),otpStep=$('otp-step'),code=$('otp-code'),verify=$('otp-submit'),otpResult=$('otp-result'),title=$('launch-title'),desc=$('launch-desc'),cells=[...otpStep.querySelectorAll('.otp-cell')];
 const originalTitle=title.textContent,originalDesc=desc.textContent;
 $('submit').textContent=labels[lang].continue;
 let stage='mobile';
 function syncCode(){
  code.value=latinDigits(code.value).replace(/[^0-9]/g,'').slice(0,6);
  cells.forEach((cell,i)=>{cell.textContent=code.value[i]||'';cell.classList.toggle('active',i===Math.min(code.value.length,5))});
  verify.disabled=code.value.length!==6;
 }
 function enterOtp(n){
  stage='otp';result.textContent='';numberStep.hidden=true;otpStep.hidden=false;title.textContent=labels[lang].title;desc.textContent=labels[lang].desc;$('otp-mobile').textContent=n;code.disabled=false;code.value='';otpResult.textContent='';syncCode();code.focus();
 }
 function editNumber(){
  stage='mobile';code.value='';code.disabled=true;syncCode();otpResult.textContent='';otpStep.hidden=true;numberStep.hidden=false;title.textContent=originalTitle;desc.textContent=originalDesc;number.focus();
 }
 code.addEventListener('input',()=>{otpResult.textContent='';syncCode()});
 code.addEventListener('paste',e=>{e.preventDefault();code.value=latinDigits(e.clipboardData.getData('text')).replace(/[^0-9]/g,'').slice(0,6);otpResult.textContent='';syncCode()});
 $('otp-edit').addEventListener('click',editNumber);
 form.addEventListener('submit',e=>{
  e.preventDefault();
  if(stage==='otp'){
   if(code.value.length!==6)return;
   if(code.value!=='123456'){otpResult.textContent=labels[lang].wrong;code.focus();return}
   // Static demonstration only, never performs real identity verification or stores a number.
   code.value='';syncCode();code.disabled=true;number.value='';consent.checked=false;$('otp-mobile').textContent='';otpResult.textContent=labels[lang].ok;
   return;
  }
  const n=normalize(number.value);
  if(!(/^(?:09\\d{9}|(?:\\+98|0098|98)9\\d{9}|\\+[1-9]\\d{7,14})$/.test(n))||(n.startsWith('+98')&&!/^\\+989\\d{9}$/.test(n))){result.textContent=labels[lang].invalid;number.focus();return}
  if(!consent.checked){result.textContent=labels[lang].consent;consent.focus();return}
  enterOtp(n);
 });
}
function render(){document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';document.title=lang==='fa'?'بایسون | راهکارهای مالی':'Bison Financial Solutions';document.getElementById('preview').innerHTML=document.getElementById('template-'+lang).innerHTML;window.scrollTo(0,0);setup()}render();
</script>`;
let html='<!doctype html><html lang="fa" dir="rtl"><head>'+head+'</head><body><div id="preview"></div><template id="template-fa">'+fa+'</template><template id="template-en">'+en+'</template>'+script+'</body></html>';
// The owner has authorized public distribution of the supplied Peyda webfonts.
// Embed these exact font bytes in the Pages document to eliminate asset path/cache failures.
let publicHtml=html;
for(const [name,uri] of Object.entries(data))publicHtml=publicHtml.replaceAll('/assets/'+name,uri);
if(!publicHtml.includes("font-family:Peyda")||publicHtml.includes("/assets/peyda-"))throw Error("Peyda font embedding failed");
await fs.writeFile(path.join(root,'index.html'),publicHtml);
// Local project preview references the public webfont assets.
await fs.writeFile(path.join(root,'preview','index.html'),html.replaceAll('/assets/','../public/assets/'));

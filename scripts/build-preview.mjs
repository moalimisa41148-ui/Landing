import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import worker from '../src/index.js';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const origin='https://bison-preview.test';
const files=['space-regular.woff','space-bold.woff','persian-regular.woff','persian-bold.woff','logo-green.png'];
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
 ? '<p class="privacy" id="privacy">نسخه پیش‌نمایش؛ شماره‌ها ذخیره نمی‌شوند.</p>'
 : '<p class="privacy" id="privacy">Preview only; numbers are not stored.</p>');
 pages[locale]=markup;
}
const head=pages.fa.split('<head>')[1].split('</head>')[0];
const fa=pages.fa.split('<body>')[1].split('</body>')[0];
const en=pages.en.split('<body>')[1].split('</body>')[0];
const script=`<script>
let lang='fa';const labels={fa:{invalid:'لطفاً یک شماره موبایل معتبر وارد کنید.',consent:'برای اطلاع‌رسانی رضایت خود را تأیید کنید.',ok:'این نسخه پیش‌نمایش است؛ شماره شما ثبت و ارسال نشده است.'},en:{invalid:'Please enter a valid mobile number.',consent:'Please agree to receive launch updates.',ok:'This is a preview; your number has not been submitted or saved.'}};
function normalize(v){return v.replace(/[۰-۹]/g,s=>"۰۱۲۳۴۵۶۷۸۹".indexOf(s)).replace(/[٠-٩]/g,s=>"٠١٢٣٤٥٦٧٨٩".indexOf(s)).replace(/[\\s()\\-]/g,'').trim()}
function setup(){
 document.querySelectorAll('a[href^="#lang-"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const next=a.getAttribute('href').slice(6);if(next!==lang){lang=next;render();}}));
 document.getElementById('waitlist').addEventListener('submit',e=>{e.preventDefault();const result=document.getElementById('result'),number=document.getElementById('mobile'),consent=document.getElementById('consent'),n=normalize(number.value);let message;if(!(/^(?:09\\d{9}|(?:\\+98|0098|98)9\\d{9}|\\+[1-9]\\d{7,14})$/.test(n))||(n.startsWith('+98')&&!/^\\+989\\d{9}$/.test(n))){message=labels[lang].invalid;number.focus()}else if(!consent.checked){message=labels[lang].consent;consent.focus()}else{message=labels[lang].ok;e.target.reset()}result.textContent=message;});
}
function render(){document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';document.title=lang==='fa'?'بایسون | راهکارهای مالی':'Bison Financial Solutions';document.getElementById('preview').innerHTML=document.getElementById('template-'+lang).innerHTML;window.scrollTo(0,0);setup()}render();
</script>`;
let html='<!doctype html><html lang="fa" dir="rtl"><head>'+head+'</head><body><div id="preview"></div><template id="template-fa">'+fa+'</template><template id="template-en">'+en+'</template>'+script+'</body></html>';
// GitHub Pages serves only the open-source fonts. Inline the open fonts and logo
// so the public preview cannot lose typography because of an asset path or cache.
let publicHtml=html.replace(/url\('\/assets\/peyda-(?:regular|black)\.ttf'\) format\('truetype'\),/g,'');
for(const [name,uri] of Object.entries(data))publicHtml=publicHtml.replaceAll('/assets/'+name,uri);
if(/peyda-(?:regular|black)\.ttf/i.test(publicHtml))throw Error('Private font location found in public preview');
await fs.writeFile(path.join(root,'index.html'),publicHtml);
// Local project preview references licensed font paths if supplied by its owner.
await fs.writeFile(path.join(root,'preview','index.html'),html.replaceAll('/assets/','../public/assets/'));

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#yr').textContent=new Date().getFullYear();
$('#mailTxt').textContent=CONFIG.CONTACT_EMAIL;

/* analytics */
if(CONFIG.GA_ID){
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+CONFIG.GA_ID;document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',CONFIG.GA_ID);
}
const track=(name,params={})=>{try{window.gtag&&gtag('event',name,params)}catch(e){}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-track]');if(t)track(t.dataset.track)});
const keyReady=()=>CONFIG.WEB3FORMS_KEY&&!CONFIG.WEB3FORMS_KEY.startsWith('YOUR_');
async function w3f(payload){
  const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:CONFIG.WEB3FORMS_KEY,...payload})});
  return r.json();
}
if(CONFIG.NOTIFY_ON_VISIT&&keyReady()&&!sessionStorage.getItem('notified')&&!/bot|crawl|spider/i.test(navigator.userAgent)){
  sessionStorage.setItem('notified','1');
  w3f({subject:'Portfolio visit',from_name:'Portfolio visitor alert',message:`Someone opened your portfolio.\nReferrer: ${document.referrer||'direct'}\nLanguage: ${navigator.language}\nScreen: ${innerWidth}x${innerHeight}\nTime: ${new Date().toString()}`}).catch(()=>{});
}

/* nav: progress bar, scroll-spy, mobile menu */
const bar=$('#progress'),links=$$('.links a');
addEventListener('scroll',()=>{bar.style.width=(scrollY/(document.body.scrollHeight-innerHeight)*100)+'%'},{passive:true});
$('#burger').onclick=e=>{const o=$('#links').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
links.forEach(a=>a.addEventListener('click',()=>$('#links').classList.remove('open')));
const spy=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){
  links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+en.target.id));
  track('section_view',{section:en.target.id});spy.unobserve(en.target)}}),{rootMargin:'-45% 0px -50% 0px'});
const spy2=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+en.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
$$('section').forEach(s=>{spy.observe(s);spy2.observe(s)});

/* reveal on scroll */
const rv=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');rv.unobserve(en.target)}}),{threshold:.12});
$$('.reveal').forEach(el=>rv.observe(el));

/* hero: rotating role + pipeline run */
const roles=['DevOps Engineer','Cloud Engineer (AWS)','Site Reliability Engineer'];
const roleEl=$('#role');
if(reduce){roleEl.textContent=roles[0]}else{
  let i=0,j=0,del=false;
  (function type(){
    const w=roles[i];roleEl.textContent=w.slice(0,j);
    if(!del&&j===w.length){del=true;return setTimeout(type,1800)}
    if(del&&j===0){del=false;i=(i+1)%roles.length}
    j+=del?-1:1;setTimeout(type,del?35:70);
  })();
}
const stages=$$('.stage'),log=$('#log');
const msgs=['webhook received · commit a3f9c1e','BUILD SUCCESS · 42 tests passed','pushed image app:v1.4.2','plan: 0 to add, 3 to change · applied','deployment "app" successfully rolled out','all targets up · error rate 0.0%'];
const times=['0.2s','31s','18s','24s','12s','5s'];
async function runPipeline(){
  const wait=ms=>new Promise(r=>setTimeout(r,reduce?0:ms));
  while(true){
    stages.forEach(s=>{s.className='stage';s.lastElementChild.textContent=''});
    log.innerHTML='$ trigger: push to main';
    for(let k=0;k<stages.length;k++){
      stages[k].classList.add('run');await wait(750);
      stages[k].className='stage ok';stages[k].lastElementChild.textContent=times[k];
      log.innerHTML=`$ <em>✓</em> ${msgs[k]}`;
    }
    log.innerHTML='$ <em>pipeline passed</em> · deployed to production';
    if(reduce)return;await wait(3500);
  }
}
runPipeline();

/* skills tabs */
const SK={
  'Cloud (AWS)':['EC2','IAM','VPC','S3','RDS','EFS','ELB','Auto Scaling','Route 53','Lambda','ECS','EKS','SNS','SQS'],
  'CI/CD':['Jenkins','GitHub Actions','AWS CodePipeline','CodeBuild','CodeDeploy','Maven','Git','GitHub'],
  'Containers & IaC':['Docker','Docker Compose','Kubernetes','Terraform','CloudFormation','Ansible'],
  'Observability':['Prometheus','Grafana','ELK Stack','CloudWatch'],
  'Scripting & OS':['Linux','Bash','Python','MySQL']
};
const tabs=$('#tabs'),chips=$('#chips');
Object.keys(SK).forEach((k,i)=>{
  const b=document.createElement('button');b.className='tab';b.role='tab';b.textContent=k;b.setAttribute('aria-selected',i===0);
  b.onclick=()=>{$$('.tab').forEach(t=>t.setAttribute('aria-selected',t===b));render(k);track('skills_tab',{tab:k})};
  tabs.appendChild(b);
});
function render(k){chips.innerHTML='';SK[k].forEach((s,i)=>{const c=document.createElement('span');c.className='chip';c.textContent=s;c.style.animationDelay=(i*25)+'ms';chips.appendChild(c)})}
render(Object.keys(SK)[0]);

/* project cards */
$$('.card').forEach(c=>{
  c.addEventListener('click',()=>{const o=c.getAttribute('aria-expanded')==='true';c.setAttribute('aria-expanded',!o);c.querySelector('.hint').textContent=o?'click to expand':'click to collapse';if(!o)track('project_expand',{project:c.dataset.name})});
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
});

/* copy email */
$('#copyMail').onclick=async()=>{
  const el=$('#mailTxt');
  try{await navigator.clipboard.writeText(CONFIG.CONTACT_EMAIL);el.textContent='copied ✓'}catch(e){location.href='mailto:'+CONFIG.CONTACT_EMAIL}
  setTimeout(()=>el.textContent=CONFIG.CONTACT_EMAIL,1600);
};

/* resume dropdowns (nav + hero) */
const RESUMES=[
  ['aws','AWS DevOps Engineer','cloud and AWS roles','Aswin_Ratheesh_AWS_DevOps_Engineer_Resume.pdf'],
  ['devops','DevOps Engineer','general DevOps and platform roles','Aswin_Ratheesh_DevOps_Engineer_Resume.pdf'],
  ['sre','Site Reliability Engineer','SRE and reliability roles','Aswin_Ratheesh_SRE_Resume.pdf'],
  ['support','Technical Support Executive','support and operations roles','Aswin_Ratheesh_Technical_Support_Executive_Resume.pdf']
];
function setDD(d,open){d.classList.toggle('open',open);d.querySelector('.ddbtn').setAttribute('aria-expanded',open)}
$$('.dd').forEach(d=>{
  const m=d.querySelector('.ddmenu');
  RESUMES.forEach(([k,t,s,f])=>{
    const a=document.createElement('a');a.href='resumes/'+f;a.target='_blank';a.rel='noopener';a.role='menuitem';
    a.dataset.track='resume_'+k;a.innerHTML=t+'<small>'+s+'</small>';m.appendChild(a);
  });
  d.querySelector('.ddbtn').addEventListener('click',e=>{
    e.stopPropagation();const o=!d.classList.contains('open');
    $$('.dd.open').forEach(x=>setDD(x,false));setDD(d,o);
  });
  m.addEventListener('click',()=>setDD(d,false));
});
document.addEventListener('click',()=>$$('.dd.open').forEach(x=>setDD(x,false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape')$$('.dd.open').forEach(x=>{setDD(x,false);x.querySelector('.ddbtn').focus()})});

/* contact form */
const form=$('#form'),msg=$('#msg'),send=$('#send');
form.addEventListener('submit',async e=>{
  e.preventDefault();msg.className='';
  const d=Object.fromEntries(new FormData(form));
  if(d.botcheck)return;
  if(!d.name.trim()||!/^\S+@\S+\.\S+$/.test(d.email)||d.message.trim().length<10){
    msg.className='err';msg.textContent='Enter your name, a valid email and a message of at least 10 characters.';return;
  }
  if(!keyReady()){
    msg.className='err';msg.textContent='Form not connected yet. Opening your email app instead.';
    location.href=`mailto:${CONFIG.CONTACT_EMAIL}?subject=${encodeURIComponent(d.topic+' - '+d.name)}&body=${encodeURIComponent(d.message+'\n\n'+d.email)}`;return;
  }
  send.disabled=true;send.textContent='Sending…';
  try{
    const r=await w3f({subject:`Portfolio: ${d.topic} from ${d.name}`,from_name:d.name,name:d.name,email:d.email,topic:d.topic,message:d.message,botcheck:''});
    if(!r.success)throw new Error(r.message);
    msg.className='ok';msg.textContent='Message sent. I will reply by email.';form.reset();track('contact_submit',{topic:d.topic});
  }catch(err){
    msg.className='err';msg.textContent=`Message failed to send. Email me directly at ${CONFIG.CONTACT_EMAIL}.`;
  }finally{send.disabled=false;send.textContent='Send message'}
});

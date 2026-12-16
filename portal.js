// Set only after the school has verified its production deployment.
const deployment='';
if(/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(deployment)){
  const link=document.getElementById('portal');
  link.href=deployment+'/login';
  link.hidden=false;
  document.getElementById('status').hidden=true;
}

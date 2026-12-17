let brandVersion='', brandEpoch=0, brandBusy=false, uploads={logo:null,stamp:null};
  const brandCall=change=>portalCall('ownerBranding',token,change);
  function displayBrand(data){
    const style=el('signed').style;
    style.setProperty('--accent',data.primary||'#006b43');
    style.setProperty('--sidebar',data.secondary||'#004d32');
    el('schoolLogo').style.backgroundImage=data.logo?'url("'+data.logo+'")':'';
    el('schoolLogo').style.backgroundSize=data.logo?'contain':'';
    el('schoolLogo').style.backgroundPosition=data.logo?'center':'';
  }
  function dashboardBrand(data){
    if(brandVersion || brandBusy) return;
    displayBrand(data);
    const epoch=brandEpoch;
    if(data.hasLogo) brandCall('logo').then(result=>{
      if(epoch===brandEpoch && result?.ok) displayBrand({...data,logo:result.logo});
    }).catch(()=>{});
  }
  function previewAsset(kind,url){
    const img=el(kind+'Preview');
    img.hidden=!url;
    if(url) img.src=url;
    else img.removeAttribute('src');
    el(kind+'Empty').hidden=!!url;
  }
  function waitBrand(value){
    brandBusy=value;
    el('brandFields').disabled=value||!brandVersion;
    el('saveBrand').disabled=value||!brandVersion;
    el('loadBrand').disabled=value;
  }
  function clearBrand(){
    brandEpoch++;
    brandVersion='';
    uploads={logo:null,stamp:null};
    el('branding').open=false;
    el('brandStatus').textContent='';
    for(const kind of ['logo','stamp']){
      el(kind+'File').value='';
      previewAsset(kind,'');
    }
    displayBrand({});
    waitBrand(false);
  }
  async function editBrand(save){
    if(!token || pending || brandBusy || (save&&!brandVersion)) return;
    const epoch=++brandEpoch;
    const change=save?{...uploads,version:brandVersion,primary:el('primary').value,secondary:el('secondary').value}:null;
    waitBrand(true);
    const status=el('brandStatus');
    status.textContent=save?'Saving branding…':'Loading branding…';
    try{
      const result=await brandCall(change);
      if(epoch!==brandEpoch) return;
      if(result?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(result?.error==='CONFLICT'){status.textContent='Branding changed elsewhere. Reload before editing.';return}
      if(result?.error==='COLOUR'){status.textContent='Choose darker colours so text stays readable.';return}
      if(result?.error==='INVALID'){status.textContent='Choose a valid JPEG or PNG up to 1 MB.';return}
      if(!result?.ok) throw Error();
      brandVersion=result.version;
      for(const kind of ['logo','stamp']){
        if(!save) previewAsset(kind,result[kind]);
        el(kind+'File').value='';
        uploads[kind]=null;
      }
      el('primary').value=result.primary;
      el('secondary').value=result.secondary;
      displayBrand({...result,logo:el('logoPreview').hidden?'':el('logoPreview').src});
      status.textContent=result.auditWarning?'Saved. Activity logging failed.':save?'Branding saved.':'Saved branding loaded.';
    }catch{
      if(epoch===brandEpoch) status.textContent='Could not confirm branding. Reload to verify.';
    }finally{
      if(epoch===brandEpoch) waitBrand(false);
    }
  }
  el('logoEmpty').className='crest';
  el('branding').ontoggle=()=>{if(el('branding').open && !brandVersion) editBrand(false)};
  el('saveBrand').onclick=()=>editBrand(true);
  el('loadBrand').onclick=()=>editBrand(false);
  el('defaults').onclick=()=>{el('primary').value='#006b43';el('secondary').value='#004d32'};
  for(const kind of ['logo','stamp']){
    const input=el(kind+'File');
    el(kind+'Reset').onclick=()=>{
      input.value='';
      uploads[kind]='';
      previewAsset(kind,'');
      el('brandStatus').textContent='Save branding to apply changes.';
    };
    input.onchange=async()=>{
      const file=input.files[0];
      if(!file || brandBusy || !token) return;
      const epoch=brandEpoch;
      waitBrand(true);
      try {
        if(!['image/jpeg','image/png'].includes(file.type) || file.size>1048576) throw Error();
        const url=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result);
          reader.onerror=reject;
          reader.readAsDataURL(file);
        });
        const img=new Image();
        img.src=url;
        await img.decode();
        if(epoch!==brandEpoch) return;
        uploads[kind]=url;
        previewAsset(kind,url);
        el('brandStatus').textContent='Preview ready. Save branding to apply changes.';
      }catch{
        if(epoch===brandEpoch){
          input.value='';
          el('brandStatus').textContent='Choose a readable PNG or JPEG up to 1 MB.';
        }
      }finally{
        if(epoch===brandEpoch) waitBrand(false);
      }
    };
  }

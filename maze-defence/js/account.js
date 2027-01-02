// Optional account UI. Guest gameplay never waits on the network.
const AETHERIS_AUTH_URL='https://mdknntielanpgoozwlpm.supabase.co';
const AETHERIS_PUBLIC_KEY='sb_publishable_OqaOf6G7UAt7LZPobFBBVg_lwBWRzwB';
const AETHERIS_AUTH_RETURN='https://gdlkk90-hub.github.io/games/maze-defence/';
let accountClient=null,accountBoot=null,accountUser=null,accountMode='login',accountBusy=false;
// Authentication remains usable if the optional account-save module fails to load.
let accountProgressReload=null;
const accountUpgradeKey='aetheris-guest-upgrade-v1';
function accountIsGuest(user=accountUser){return !!user?.is_anonymous}
function accountUpgradeRecord(user=accountUser){try{const r=JSON.parse(localStorage.getItem(accountUpgradeKey)||'null');return r?.uid===user?.id?r:null}catch{return null}}
function accountUpgradePending(user=accountUser){return !!user&&(!!accountUpgradeRecord(user)||user.user_metadata?.aetheris_upgrade_pending===true)}
function accountUpgradeMode(user=accountUser){if(!user)return null;if(accountIsGuest(user))return accountUpgradeRecord(user)||user.new_email?'verify':'upgrade';return accountUpgradePending(user)?'finish':null}
function accountRememberUpgrade(user,email,name){localStorage.setItem(accountUpgradeKey,JSON.stringify({uid:user.id,email,name}))}
function accountClearUpgrade(uid){if(accountUpgradeRecord({id:uid}))localStorage.removeItem(accountUpgradeKey)}
function accountAssertSameUser(uid,user){if(!user||user.id!==uid)throw Error('Account changed. Your original guest progress has not been moved.');return user}

function accountProgressLabel(){try{if(typeof accountProgressMessage==='string'&&accountProgressMessage)return accountProgressMessage}catch{}return typeof accountProgressSync==='function'?'Signed in · account sync pending':'Signed in · cloud sync temporarily unavailable'}
function accountEnsureProgress(){if(typeof accountProgressSync==='function')return Promise.resolve(true);if(accountProgressReload)return accountProgressReload;accountProgressReload=new Promise(resolve=>{const el=document.createElement('script');el.src='js/account-progress.js?v=20261231-auth-recovery-retry';el.async=true;el.onload=()=>resolve(typeof accountProgressSync==='function');el.onerror=()=>{el.remove();resolve(false)};document.head.append(el)}).then(ready=>{if(ready&&accountUser){void accountProgressSync()}return ready}).catch(()=>false);return accountProgressReload}
function accountProgressPanel(root){if(typeof accountProgressControls==='function'){accountProgressControls(root);return}const note=document.createElement('small');note.textContent='Cloud sync temporarily unavailable. Your device progress is preserved.';root.append(note)}
function initAccount(){
 const dialog=$('accountDialog'),status=$('accountStatus'),form=$('accountForm'),email=$('accountEmail'),pass=$('accountPassword'),name=$('accountName'),open=$('accountOpen'),signed=$('accountSigned'),guest=$('accountGuest'),recover=$('accountRecover'),profileName=$('accountProfileName');
 const quickLogout=$('accountQuickLogout'),headerLogout=$('accountHeaderLogout'),alternatives=$('accountAlternative');
 // Discord sign-in and linking are paused, including on older cached pages.
 $('accountDiscordLogin')?.remove();$('accountDiscord')?.remove();
 const sayAccount=(s)=>{status.textContent=s||''};
 const confirmPass=$('accountPasswordConfirm'),later=$('accountGuestLater');
 function mode(m){
  accountMode=m;const signup=m==='signup',upgrade=m==='upgrade',verify=m==='verify',finish=m==='finish',reset=m==='recover',update=m==='update',newPassword=signup||finish||update;
  $('accountNameRow').hidden=!(signup||upgrade);name.required=signup||upgrade;
  $('accountEmailRow').hidden=update||finish;email.required=!(update||finish);email.readOnly=verify;
  $('accountPasswordRow').hidden=reset||upgrade||verify;pass.required=!(reset||upgrade||verify);pass.minLength=newPassword?8:1;pass.autocomplete=newPassword?'new-password':'current-password';
  $('accountPasswordConfirmRow').hidden=!newPassword;confirmPass.required=newPassword;confirmPass.value='';pass.value='';
  $('accountSubmit').textContent=signup?'Create account':upgrade?'Send verification email':verify?'I have verified my email':finish?'Set password & secure account':reset?'Send reset email':update?'Set new password':'Log in';
  $('accountToggle').hidden=update||reset||upgrade||verify||finish;$('accountToggle').textContent=signup?'Already registered? Log in':'Create an account';
  $('accountForgot').hidden=update||reset||upgrade||verify||finish;$('accountBackLogin').hidden=!reset;
  $('accountResend').hidden=update||reset||upgrade||finish;$('accountResend').textContent=verify?'Resend verification email':'Resend confirmation email';
  $('accountChangeEmail').hidden=!verify;later.hidden=!(upgrade||verify||finish);
  $('accountTitle').textContent=upgrade?'Secure guest account':verify?'Verify your email':finish?'Finish securing account':update||reset?'Reset password':signup?'Create an account':accountUser?'My Account':'Sign in';
  if(alternatives)alternatives.hidden=m!=='login';
  $('accountImportRow').hidden=reset||update||upgrade||verify||finish;if(signup)$('accountImport').checked=true;
  const pending=accountUpgradeRecord();
  if(upgrade){name.value=pending?.name||accountUser?.user_metadata?.display_name||profileName.value||'';email.value=pending?.email||accountUser?.new_email||''}
  if(verify)email.value=pending?.email||accountUser?.new_email||email.value;
  $('accountFlowNote').textContent=upgrade?'Keep your existing guest account and all its progress. Verify an email first, then set a password.':verify?'Open the verification link in this browser. Your guest progress stays available while you wait.':finish?'Your email is linked. Set a password to complete your permanent account.':signup?'Your existing device progress stays safe. Use your email and password to sign in.':'';
 }
 function paint(){
  const has=!!accountUser,upgrading=!!accountUpgradeMode(),updating=accountMode==='update'||['upgrade','verify','finish'].includes(accountMode);
  guest.hidden=has&&!updating;signed.hidden=!has||updating;
  open.textContent=upgrading?'Secure Account':has?'My Account':'Log In';open.title=upgrading?'Secure guest account':has?'My Account':'Log in or create an account';open.setAttribute('aria-label',open.title);open.classList.toggle('signed-in',has&&!upgrading);
  for(const b of [quickLogout,headerLogout])if(b){b.hidden=!has||updating||upgrading;b.disabled=accountBusy;}
  $('accountBarStatus').textContent=upgrading?'Guest account · secure it to recover access':has?accountProgressLabel():'Guest play · progress saved on this device';
  $('accountIdentity').textContent=has?(accountUser.email||'Signed in'):'';
  if(!updating&&accountMode==='login')$('accountTitle').textContent=has?'My Account':'Sign in';
 }
 function resumeUpgrade(show=false){
  const m=accountUpgradeMode();if(!m||accountMode==='update')return;
  if(accountMode!==m)mode(m);paint();if(show&&!dialog.open)dialog.showModal();
 }
 async function checkUpgrade(){
  const uid=accountUser?.id;if(!uid)throw Error('Guest session unavailable. Keep playing on this device and try again.');
  const {data,error}=await accountClient.auth.getUser();if(error)throw error;
  accountUser=accountAssertSameUser(uid,data.user);
  if(accountIsGuest()){mode('verify');sayAccount('Email verification is still pending. Check your inbox or resend the link.');return}
  const fresh=await accountClient.auth.refreshSession();if(fresh.error)throw fresh.error;
  accountUser=accountAssertSameUser(uid,fresh.data.session?.user);
  if(accountIsGuest())throw Error('Verification has not completed. Please try again.');
  mode('finish');sayAccount('Email verified. Set your password to finish securing your account.');
 }
 async function loadProfile(user){if(!user)return;const uid=user.id;let result=await accountClient.from('aetheris_profiles').select('display_name').eq('user_id',uid).maybeSingle();if(accountUser?.id!==uid)return;if(result.error){sayAccount('Could not load your profile: '+result.error.message);return}if(!result.data){let n=String(user.user_metadata?.display_name||'').trim();if(!/^[A-Za-z0-9 _-]{3,24}$/.test(n))n='Player '+uid.slice(0,8);result=await accountClient.from('aetheris_profiles').insert({user_id:uid,display_name:n}).select('display_name').single();if(result.error){sayAccount('Profile not yet available. Try reopening your account.');return}}if(accountUser?.id!==uid)return;profileName.value=result.data.display_name;if(!accountUpgradeMode()){open.textContent='My Account';open.title=result.data.display_name+' · My Account';open.setAttribute('aria-label',open.title);}}
 async function boot(){if(accountBoot)return accountBoot;accountBoot=(async()=>{if(!window.supabase?.createClient){await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';el.async=true;el.onload=resolve;el.onerror=()=>{el.remove();reject(new Error('Account service could not load'))};document.head.append(el)})}accountClient=window.supabase.createClient(AETHERIS_AUTH_URL,AETHERIS_PUBLIC_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});accountClient.auth.onAuthStateChange((event,session)=>{const previousId=accountUser?.id,wasGuest=accountIsGuest();accountUser=session?.user||null;if(previousId!==accountUser?.id||wasGuest!==accountIsGuest())setTimeout(profileAccountChanged,0);if(event==='PASSWORD_RECOVERY'){mode('update');if(!dialog.open)dialog.showModal()}else if(event==='SIGNED_OUT'){mode('login');profileName.value=''}else if(!accountBusy&&accountUpgradeMode()){resumeUpgrade(accountUpgradeMode()==='finish'&&lobbyVisible)}paint();if(lobbyVisible&&accountUser&&accountMode!=='update')setTimeout(()=>loadProfile(accountUser).catch(e=>sayAccount(e.message)),0)});const {data,error}=await accountClient.auth.getSession();if(error)throw error;accountUser=data.session?.user||null;resumeUpgrade(accountUpgradeMode()==='finish'&&lobbyVisible);paint();if(accountUser){guestFinishImport(accountUser);casualAccountChanged();void accountEnsureProgress()}return accountClient})().catch(e=>{accountBoot=null;throw e});return accountBoot}
 async function task(fn){if(accountBusy)return;accountBusy=true;for(const b of [quickLogout,headerLogout])if(b)b.disabled=true;form.querySelectorAll('button').forEach(b=>b.disabled=true);$('accountSaveName').disabled=true;$('accountLogout').disabled=true;sayAccount('');try{await boot();await fn()}catch(e){const code=e.code||'';sayAccount(code==='email_not_confirmed'?'Email not confirmed. Check your inbox and spam folder, or use Resend confirmation below.':code==='email_address_not_authorized'?'This email cannot receive messages from the current mail service. Contact the game administrator.':code==='over_email_send_rate_limit'||code==='over_request_rate_limit'?'Too many email requests. Try again later.':e.message||String(e))}finally{accountBusy=false;form.querySelectorAll('button').forEach(b=>b.disabled=false);$('accountSaveName').disabled=false;$('accountLogout').disabled=false;paint()}}
 function openAccountWithMode(m,consent=false){mode(accountUpgradeMode()||m);$('accountImport').checked=consent||m==='signup';if(!dialog.open)dialog.showModal();task(async()=>{resumeUpgrade();if(accountUser)await loadProfile(accountUser)})}window.openAetherisAccount=openAccountWithMode;open.onclick=()=>accountUser&&!accountUpgradeMode()&&$('progressOpen')?$('progressOpen').click():openAccountWithMode('login');$('accountClose').onclick=()=>dialog.close();$('accountGuestPlay').onclick=later.onclick=()=>dialog.close();$('accountChangeEmail').onclick=()=>{mode('upgrade');sayAccount('')};$('accountToggle').onclick=()=>{mode(accountMode==='signup'?'login':'signup');sayAccount('')};$('accountForgot').onclick=()=>{mode('recover');sayAccount('')};$('accountBackLogin').onclick=()=>{mode('login');sayAccount('')};
 form.onsubmit=e=>{e.preventDefault();const m=accountMode,em=email.value.trim(),pw=pass.value,n=name.value.trim(),importProgress=$('accountImport').checked;
 if(['signup','finish','update'].includes(m)&&pw!==confirmPass.value){sayAccount('Passwords do not match.');return}
 task(async()=>{let result;
 if(m==='upgrade'){
  if(!accountIsGuest())throw Error('Guest session changed. Reopen your account.');
  if(!/^[A-Za-z0-9 _-]{3,24}$/.test(n))throw Error('Use a player name with 3–24 letters, numbers, spaces, underscores or hyphens.');
  const uid=accountUser.id,previous=accountUpgradeRecord();accountRememberUpgrade(accountUser,em,n);
  try{result=await accountClient.auth.updateUser({email:em,data:{display_name:n,aetheris_upgrade_pending:true}},{emailRedirectTo:AETHERIS_AUTH_RETURN});if(result.error)throw result.error;accountUser=accountAssertSameUser(uid,result.data.user)}
  catch(e){if(previous)accountRememberUpgrade({id:uid},previous.email,previous.name);else accountClearUpgrade(uid);throw e}
  if(accountIsGuest()){mode('verify');sayAccount('Verification email requested. Open the link in this browser, then return here.')}
  else await checkUpgrade();
  return;
 }else if(m==='verify'){await checkUpgrade();return}
 else if(m==='finish'){
  if(!accountUser||accountIsGuest()||!accountUpgradePending())throw Error('Verify your email before setting a password.');
  const uid=accountUser.id,pending=accountUpgradeRecord(),displayName=pending?.name||accountUser.user_metadata?.display_name;
  result=await accountClient.auth.updateUser({password:pw,data:{aetheris_upgrade_pending:false}});if(result.error)throw result.error;
  accountUser=accountAssertSameUser(uid,result.data.user);accountClearUpgrade(uid);
  mode('login');sayAccount('Account secured. Your existing guest ID and progression are retained.');
  try{await loadProfile(accountUser);if(/^[A-Za-z0-9 _-]{3,24}$/.test(displayName||'')){const saved=await accountClient.from('aetheris_profiles').update({display_name:displayName}).eq('user_id',uid);if(saved.error)throw saved.error;profileName.value=displayName}}catch(e){sayAccount('Account secured. You can update your player name in My Account.')}
  if(typeof accountProgressSync==='function')void accountProgressSync();return;
 }else if(m==='signup'){
  if(accountUser)throw Error('You already have an active session. Reopen your account to secure it without losing progress.');
if(!/^[A-Za-z0-9 _-]{3,24}$/.test(n))throw Error('Use a player name with 3–24 letters, numbers, spaces, underscores or hyphens.');result=await accountClient.auth.signUp({email:em,password:pw,options:{data:{display_name:n},emailRedirectTo:AETHERIS_AUTH_RETURN}});if(result.error)throw result.error;if(importProgress&&result.data.user?.id)guestRememberImport(result.data.user.id);sayAccount(result.data.session?'Account created.':'Check your email to confirm your account, then log in. If selected, your progress backup starts after login.');mode('login')}else if(m==='recover'){result=await accountClient.auth.resetPasswordForEmail(em,{redirectTo:AETHERIS_AUTH_RETURN});if(result.error)throw result.error;sayAccount('If an account exists, check your email for a reset link.');mode('login')}else if(m==='update'){result=await accountClient.auth.updateUser({password:pw});if(result.error)throw result.error;mode('login');sayAccount('Password updated.')}else{if(accountUser)throw Error('You already have an active session. Reopen your account.');result=await accountClient.auth.signInWithPassword({email:em,password:pw});if(result.error)throw result.error;pass.value='';if(importProgress&&result.data.user?.id)guestRememberImport(result.data.user.id);sayAccount('Logged in.')}confirmPass.value='';if(m==='signup'||m==='login')accountUser=result?.data?.session?.user||null;else if(m==='update')accountUser=result?.data?.user||accountUser;paint();if(accountUser&&accountMode!=='update'){guestFinishImport(accountUser);await loadProfile(accountUser);if(lobbyVisible){if(typeof accountProgressSync==='function')void accountProgressSync();else void accountEnsureProgress()}}$('accountImport').checked=false;})};
 $('accountResend').onclick=()=>{if(!email.value.trim()||!email.checkValidity()){email.reportValidity();return}task(async()=>{const {error}=await accountClient.auth.resend({type:accountMode==='verify'?'email_change':'signup',email:email.value.trim(),options:{emailRedirectTo:AETHERIS_AUTH_RETURN}});if(error)throw error;sayAccount('If confirmation is pending and email delivery is enabled, a new link has been requested. Check inbox and spam.')})};
 $('accountSaveName').onclick=()=>task(async()=>{const n=profileName.value.trim();if(!accountUser||!/^[A-Za-z0-9 _-]{3,24}$/.test(n))throw Error('Use a name of 3–24 characters.');const {error}=await accountClient.from('aetheris_profiles').update({display_name:n}).eq('user_id',accountUser.id);if(error)throw error;open.textContent='My Account';open.title=n+' · My Account';open.setAttribute('aria-label',open.title);sayAccount('Profile saved.')});
 $('accountLogout').onclick=()=>task(async()=>{if(accountUpgradeMode())throw Error('Secure this guest account before logging out so you can recover it.');const {error}=await accountClient.auth.signOut();if(error)throw error;accountUser=null;mode('login');sayAccount('Logged out. You can keep playing as a guest.')});
 if(quickLogout)quickLogout.onclick=async()=>{if(accountBusy||!accountUser)return;await $('accountLogout').onclick();if(accountUser&&!dialog.open)dialog.showModal()};
 if(headerLogout)headerLogout.onclick=()=>{if(accountBusy||!accountUser||!confirm('Log out of your account?'))return;return quickLogout?.onclick?.()};
 dialog.addEventListener('close',()=>{pass.value='';confirmPass.value=''});window.addEventListener('focus',()=>{if(dialog.open&&accountMode==='verify'&&!accountBusy)void task(checkUpgrade)});mode('login');paint();
 // Restore an existing session on the menu or process an auth redirect, but never require sign-in.
 let restore=false;try{restore=Object.keys(localStorage).some(k=>k==='sb-mdknntielanpgoozwlpm-auth-token'||k.startsWith('sb-mdknntielanpgoozwlpm-auth-token-'))}catch{}
 if(restore||(lobbyVisible&&(location.search.includes('code=')||location.hash.includes('access_token=')||location.hash.includes('error=')||location.search.includes('error=')))){const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1)),err=q.get('error_description')||h.get('error_description');if(err){sayAccount(err);if(!dialog.open)dialog.showModal()}boot().catch(e=>{paint();sayAccount(accountUser?'Signed in; account services are temporarily unavailable.':'Unable to restore login: '+e.message);if(!dialog.open)dialog.showModal()})}
}

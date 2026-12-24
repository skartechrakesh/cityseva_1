// This utility only talks to the local Auth emulator. Never use these passwords elsewhere.
const base = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
async function post(path, body) {
  const response = await fetch(base+path, {
    method:'POST', redirect:'error', headers:{'Content-Type':'application/json', Authorization:'Bearer owner'},
    body: JSON.stringify(body)
  });
  const json=await response.json();
  if (!response.ok) throw new Error(json.error.message);
  return json;
}
for (const role of ['authority','field','admin']) {
  const email=role+'@cityseva.test';
  const credentials={email,password:'CitySeva-Test-24',returnSecureToken:true};
  let user;
  try { user=await post('/accounts:signUp?key=demo-key',credentials); }
  catch (err) {
    if (err.message !== 'EMAIL_EXISTS') throw err;
    user=await post('/accounts:signInWithPassword?key=demo-key',credentials);
  }
  const claims=role === 'field' ? {role,team:'Road Crew Alpha'} : {role};
  await post('/projects/demo-cityseva/accounts:update',{localId:user.localId,customAttributes:JSON.stringify(claims)});
  console.log('Local account ready:',email);
}

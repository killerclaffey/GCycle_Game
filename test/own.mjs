// A new rider owns no bike, so a test that starts rides from the menu gives itself the three it used to start with
export const own=p=>p.addInitScript(()=>{try{if(!localStorage.getItem('rainshadow.purse'))localStorage.setItem('rainshadow.purse',JSON.stringify({xp:0,c:0,b:['regular','complaint','goody'],w:['aged','crumbly','mild']}));}catch{}});

const test=require("node:test");
const assert=require("node:assert/strict");
const {createProgress}=require("../src/progress");
const point={surah:4,page:78,y:432.5,zoom:4};
function memory(){
  const store=new Map();
  return {
    async getItem(key){return store.get(key)??null;},
    async setItem(key,value){store.set(key,value);}
  };
}
test("Resume after restart restores page, offset and zoom",async()=>{
  const disk=memory();
  const app=createProgress(disk,assert.fail);
  assert.equal(await app.read(),null);
  await app.save(point);
  const restarted=createProgress(disk,assert.fail);
  assert.deepEqual(await restarted.read(),point);
});
test("A delayed write cannot overwrite the latest page",async()=>{
  const disk=memory();
  const save=disk.setItem;
  disk.setItem=async(k,v)=>{
    if(JSON.parse(v).page===77)await new Promise(r=>setTimeout(r,15));
    await save(k,v);
  };
  const app=createProgress(disk,assert.fail);
  app.save({...point,page:77});
  app.save(point);
  assert.deepEqual(await app.read(),point);
});
test("Invalid offsets are ignored and storage failures do not stop later saves",async()=>{
  const disk=memory();
  let warnings=0;
  const app=createProgress(disk,()=>warnings++);
  const save=disk.setItem;
  disk.setItem=async()=>{throw Error('storage unavailable')};
  await app.save(point);
  assert.equal(warnings,1);
  disk.setItem=save;
  await app.save(point);
  await app.save({...point,y:-30});
  assert.deepEqual(await app.read(),point);
});

import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {activityStats} from './mega-activity.js';
import {presets} from './mega-rules.js';
 const {fresh,settle}=await import('./mega-rules.js');
 const demo=()=>fresh({mode:'surprise',items:presets,zone:'America/Chicago'});
 const trial=demo(),quiet=demo();
 const small=['A','B','C'].map((name,i)=>({id:name,name,total:[2,1,1][i],days:1,streak:1,late:1,pictures:0,peak:1,cheer:1,minis:0,rare:0,variety:1}));
 settle(quiet,small,'auto');
 assert.equal(Object.keys(quiet.results).length,3);
 const strong=small.map((t,i)=>({...t,total:[25,18,18][i],days:[1,6,6][i],streak:[1,4,4][i],peak:[25,8,8][i],pictures:[4,8,9][i],cheer:[2,1,0][i]}));
 settle(trial,strong,'auto');
 assert.deepEqual(trial.results.streak.winners,['B','C']);
 assert.equal(trial.results.days,undefined);
 assert.ok(Object.keys(trial.results).length<=6);
 const frozen=JSON.stringify(trial);
 settle(trial,small,'auto');assert.equal(JSON.stringify(trial),frozen);
 const incomplete=demo();
 settle(incomplete,strong.map(t=>({...t,streak:null,days:null,peak:null,late:null})),'auto');
 assert.equal(incomplete.results.streak,undefined);
const sql=new DatabaseSync(':memory:');
sql.exec('PRAGMA foreign_keys=OFF');
for(const file of ['0003_shared_hunts','0004_hunt_photos','0005_hunt_hq','0008_christmas_moments','0009_hunt_captures','0012_hunt_legacy_photo_social']){
 sql.exec(readFileSync(new URL('./'+file+'.sql',import.meta.url),'utf8'));
}
const hid='demo',a={playerId:'A'},b={playerId:'B'},c={playerId:'C'};
for(const {playerId} of [a,b,c]){
 sql.prepare('INSERT INTO hunt_moments VALUES(?,?,?,?,?)').run('post-'+playerId,hid,playerId,'',1);
}
for(let i=0;i<3;i++)sql.prepare("INSERT INTO hunt_moment_finds VALUES(?,?,'',?,1)").run(hid,a.playerId,i);
 const stamp=Date.parse('2025-12-02T02:00:00Z');
 for(const [index,offset] of [0,1,1].entries())sql.prepare("UPDATE hunt_moment_finds SET found_at=? WHERE player_id=? AND clue=? AND source=''").run(stamp+offset*86400000,a.playerId,index);
 for(const who of [a,b,c]){
  const key=sql.prepare('SELECT id FROM hunt_moments WHERE player_id=?').get(who.playerId).id;
  for(let i=0;i<3;i++)sql.prepare('INSERT INTO hunt_moment_comments VALUES(?,?,?,?,?,?)').run(crypto.randomUUID(),hid,key,a.playerId,'Cheer',stamp);
  sql.prepare('INSERT INTO hunt_moment_reactions VALUES(?,?,?,?)').run(hid,key,a.playerId,'heart');
 }
 const mini=crypto.randomUUID();
 sql.prepare('INSERT INTO hunt_nights VALUES(?,?,?,?,?,?)').run(mini,hid,'colors','Colors','[{"megaIndex":0},{"megaIndex":1}]',stamp);
 sql.prepare('INSERT INTO hunt_night_progress VALUES(?,?,?,?)').run(mini,a.playerId,'[0,1]',stamp);
 for(const [clue,share] of [[0,1],[1,0]])sql.prepare('INSERT INTO hunt_photos(id,hunt_id,player_id,clue_index,object_key,shared,created_at) VALUES(?,?,?,?,?,?,?)').run(crypto.randomUUID(),hid,a.playerId,clue,'sample'+clue,share,stamp);
 sql.prepare('INSERT INTO hunt_night_photos(id,hunt_id,night_id,player_id,clue_index,object_key,shared,created_at) VALUES(?,?,?,?,?,?,?,?)').run(crypto.randomUUID(),hid,mini,a.playerId,0,'repeat',1,stamp);
const people=[{id:'A',found_json:'[0,1,2]'},{id:'B',found_json:'[]'},{id:'C',found_json:'[]'}];
const teams=[{id:'A',total:3}];
const all=query=>sql.prepare(query).all(...query.match(/\?/g).map(()=>hid));
await activityStats(all,teams,people,[],'America/Chicago',true,stamp+2*86400000);
assert.deepEqual(teams[0],{id:'A',total:3,days:2,streak:2,peak:2,pictures:1,minis:1,cheer:2,late:3});
await activityStats(all,teams,people,[],'Europe/London',false,stamp+2*86400000);
assert.equal(teams[0].late,0);
assert.equal(teams[0].pictures,1);
console.log('PASS: surprise thresholds, ties, partial histories, time zones, photo deduplication and privacy, mini completion and capped social credit.');
// Release gates for an existing season with attached media and active teams.
const migration=readFileSync(new URL('./0014_mega_finales.sql',import.meta.url),'utf8');
const snapshot=()=>sql.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'mega_%' ORDER BY name").all()
 .map(({name})=>[name,sql.prepare('SELECT * FROM '+name+' ORDER BY rowid').all()]);
const prior=snapshot();
sql.exec('BEGIN');sql.exec(migration);sql.exec('ROLLBACK');
assert.deepEqual(snapshot(),prior);
sql.exec(migration);
const start=sql.prepare('SELECT active_from FROM mega_catalog_versions').get().active_from;
sql.exec(migration);
assert.equal(sql.prepare('SELECT active_from FROM mega_catalog_versions').get().active_from,start);
assert.deepEqual(snapshot(),prior);
const end=stamp+2*86400000;
sql.prepare("UPDATE hunt_night_progress SET updated_at=?").run(end);
sql.prepare("UPDATE hunt_photos SET shared=1,created_at=? WHERE clue_index=1").run(end);
sql.prepare("UPDATE hunt_moment_finds SET found_at=? WHERE clue=2").run(end);
sql.prepare('DELETE FROM hunt_moment_reactions').run();
sql.prepare("UPDATE hunt_moment_comments SET created_at=? WHERE post_key='post-B'").run(end);
for(const zone of ['America/Los_Angeles','Asia/Tokyo','Australia/Sydney','America/Chicago']){
 await activityStats(all,teams,people,[],zone,false,end);
 assert.deepEqual([teams[0].pictures,teams[0].minis,teams[0].cheer],[1,0,1]);
 assert.equal(teams[0].days,null);
}
console.log('PASS: migration rollback, repeat application, preserved prior records and strict end cutoff in four zones.');

import {initial,apply,parse,petalBlocks,isUser,stats,fields} from './core.js?v=0790';

export const tokenOf=(id,m)=>id+'/'+Array.from(m.mes||'').reduce((n,x)=>Math.imul(n^x.charCodeAt(0),16777619),-2128831035);
const stamp=m=>String(m.send_date??'');
const reply=m=>m&&!m.is_user&&!m.is_system;
export function checkpoint(state){
    const {before,pulse,...rest}=state;
    return structuredClone(rest);
}
export function record(rows,id,m,base,pulse){
    const row={id,stamp:stamp(m),hash:tokenOf(0,m),base};
    if(pulse){
        const {target,change,mood,emotion,intensity}=pulse;
        row.input={target,change,mood,emotion,intensity};
    }
    const at=rows.findIndex(x=>x.id>=id);
    rows.splice(at<0?rows.length:at,rows.length,row);
}
// Only match earlier positions. After a deletion the same surviving message cannot move right.
export function deletionPlan(rows,chat){
    let start=-1, last=-1;
    const keep=[];
    for(let j=0;j<rows.length;j++){
        const row=rows[j];
        const matches=i=>reply(chat[i]) && (!row.stamp||stamp(chat[i])===row.stamp) && tokenOf(0,chat[i])===row.hash;
        let id=row.id;
        if(!matches(id)){
            id=-1;
            for(let i=last+1;i<Math.min(chat.length,row.id);i++){
                if(matches(i)){id=i;break}
            }
            // An edited message or a swipe is not a deletion.
            if(id<0 && row.stamp && reply(chat[row.id]) && stamp(chat[row.id])===row.stamp)id=row.id;
        }
        if(id!==row.id && start<0)start=j;
        if(id>=0){
            if(start>=0)keep.push({id,input:row.input});
            last=id;
        }
    }
    return start<0?null:{start,keep,base:structuredClone(rows[start].base)};
}

// Old versions have no reliable opening checkpoint. Recalculate only the displayed numbers.
export function recount(state,chat,c,user){
    const next=structuredClone(state);
    const keys=['hp','mood',...fields];
    for(const p of [next.me,...next.persons]){
        const empty=stats();
        for(const k of keys)p[k]=p.base?.[k]??empty[k];
        Object.assign(p,{delta:{},reported:[],why:{},thought:'',feel:'neutral'});
    }
    delete next.before;
    delete next.got;
    next.seen=[];next.lastId=null;next.turns=0;
    const rows=[];
    for(let id=0;id<chat.length;id++){
        const m=chat[id];
        if(!reply(m))continue;
        const blocks=petalBlocks(m.mes);
        if(!blocks.length)continue;
        record(rows,id,m,next);
        for(const block of blocks){
            const {data}=parse(block[0]);
            const temp=initial();
            temp.names=[...next.names];
            temp.me=structuredClone(next.me);
            temp.persons=structuredClone(next.persons);
            const people=[data.people||[]].flat().filter(x=>x?.name).map(x=>isUser(x.name,[user,next.me.prefix])?{...x,name:'나'}:x);
            apply(temp,{...c,auto:true,relations:true,stats:true,moods:true,extra:[],step:0},{people,minutes:0});
            for(const [i,p] of [next.me,...next.persons].entries()){
                const q=i?temp.persons[i-1]:temp.me;
                for(const k of [...keys,'delta','reported','why','thought','feel'])p[k]=q[k];
            }
        }
        next.lastId=id;
        next.got=tokenOf(id,m);
        next.seen=[...next.seen.slice(-49),next.got];
        next.turns++;
    }
    if(rows.length)next.before=structuredClone(rows.at(-1).base);
    return {next,rows};
}

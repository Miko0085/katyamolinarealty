// Shared pagination arithmetic. Never imply inaccessible pages are navigable.
export const PAGE_SIZE=24;
export function pagination(total,page,limit,maxPage,hasMore){
 const known=Number.isSafeInteger(total)&&total>=0;
 const totalPages=known?Math.ceil(total/limit):null;
 const available=known?Math.min(totalPages,maxPage):null;
 const last=available??Math.min(maxPage,page+(hasMore?1:0));
 const numbers=new Set();
 if(last>0){numbers.add(1);for(let n=Math.max(1,page-2);n<=Math.min(last,page+2);n++)numbers.add(n);if(known)numbers.add(last);}
 const items=[];let previous=0;for(const n of [...numbers].sort((a,b)=>a-b)){if(previous&&n-previous===2)items.push(previous+1);else if(previous&&n-previous>2)items.push(null);items.push(n);previous=n;}
 return {known,totalPages,available,items,previous:page>1,next:hasMore&&page<maxPage&&(!known||page<available),capped:known&&totalPages>maxPage};
}

/* The one-off import from the old Visualsoft sites is finished, so this endpoint is switched off. */
const gone=()=>Response.json({error:'The data import has finished and is switched off.'},{status:410,headers:{'Cache-Control':'no-store'}});
export const OPTIONS=gone;export const POST=gone;export const GET=gone;

/* thumbnail-board-settings.js v2.4, Jan 1 2027. The sample board, and the file to copy for a new one. Only words, pictures and settings live here; how it looks and works is in thumbnail-board.css and thumbnail-board.js.
   New board: copy this file and thumbnail-board.html under new names, point the copied page at the copied settings, then change the words, the key and the pictures.
   What each setting does is listed at the top of thumbnail-board.js. Private content never goes here, because this file is public: use store instead (travel-rituals-settings.js shows how). */
{
const d=(bg,x)=>`<svg viewBox="0 0 300 200" role="img" aria-label="Sample drawing"><rect width="300" height="200" fill="${bg}"/>${x}</svg>`;
const A=d('#dbe7ee','<path d="M0 200 90 80l60 70 50-50 100 100z" fill="#2f6286"/><circle cx="230" cy="50" r="22" fill="#e9b44c"/>'),B=d('#f2ede4','<circle cx="150" cy="80" r="34" fill="#8a6a4f"/><path d="M85 200c0-50 30-75 65-75s65 25 65 75z" fill="#2f8f7a"/>'),C=d('#e9e4f0','<rect x="70" y="45" width="160" height="110" rx="6" fill="#fff" stroke="#5a4785" stroke-width="4"/><path d="M90 80h120M90 100h120M90 120h70" stroke="#5a4785" stroke-width="6"/>');
window.BOARD={
 title:'Thumbnail Board',version:'v2.4',name:'This is a sample.',lead:'Small pictures you take in at a glance: look, read the title, read one sentence. Everything on it is made up.',
 key:'sample',size:180,
 tabs:[
  {id:'choose',kind:'pick',label:'Choose',data:'choose',one:'idea',many:'ideas',start:true},
  {id:'browse',kind:'browse',label:'Browse',data:'browse'},
  {id:'names',kind:'names',label:'Names',data:'names'},
  {id:'record',kind:'record',label:'Look back',data:'record',jump:'choose',note:'A plain list to look back on. Tap a name to land on its card.'}],
 data:{
  choose:{sections:[
   {t:'First group',items:[
    {t:'Sample idea one',svg:A,film:'thumbnail-board-sample.mp4',still:'data:image/webp;base64,UklGRgoBAABXRUJQVlA4IP4AAADQCQCdASpUADgAPw14tlAsKCWisVsZcYAhiUAZKpVFIsIdHS+QRyDuhHhyBstxrUQq612oK1WOzT4VueTX8PRyLJsiM7rSxFKWR4Y2HdWT7FUkWnAdpoAA/vAMZDlr3jSd4r33LzusW/lLej3HPeFqzbl3gt1n8kF0SUmjMK8Zw/HoUCitI2hcXZ8PQdVztF95LAPIi6j5rx/34Be9EC5WF3FR4hms8vzGx4+Pu5dHoHPHllQVhneY+ilFoMXDWs98XSSTUlIHqA1zXwzqpuvI7NhK3w7OZDnOji2ApBIWuVx889oTEtppQyzPy732AANIVCEvWpUTmumPVMtgAA==',say:'Tap the picture to play its film. The tiny buttons move it to another section, the X deletes, and the bubble opens a comment.',old:'The sentence as it was first written.',src:[['Sample person','#sample-person']]},
    {t:'Sample idea two',svg:B,say:'Two lines of text is about right at this size.',src:[['Sample place','#sample-place']]},
    {t:'Sample idea three',svg:C,say:'A parked card waits in a closed section at the bottom.'}]},
   {t:'Second group',items:[{t:'Sample idea four',svg:A,say:'A card that is not on the shortlist waits here.'},{t:'Sample idea five',svg:C,say:'Add your own with the button at the top.'}]}]},
  browse:{items:[
    {t:'Sample person',who:'Name, and when',svg:B,say:'Who they are and what they did, in one sentence.'},
    {t:'Sample place',who:'Country',svg:A,say:'What makes it worth a look, in one sentence.'},
    {t:'Sample project',who:'Maker, and when',svg:C,say:'What it is, in one sentence. Links to sources sit underneath.'}],notes:['Notes about the set, such as how sure the facts are, go here.']},
  names:{items:[{t:'First name',d:'what it suggests',keep:1},{t:'Second name',d:'what it suggests'},{t:'Third name',d:'what it suggests',pick:1}]},
  record:[['Earlier','Sample idea one','How it was first described.','Round 1','Liked it',''],['Earlier','Sample idea two','How it was first described.','Round 2','Maybe','A comment you left.']]}
};
}

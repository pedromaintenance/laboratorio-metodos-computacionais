import {EditorView,basicSetup} from "codemirror";
import {cpp,cppLanguage} from "@codemirror/lang-cpp";
import {HighlightStyle,syntaxHighlighting} from "@codemirror/language";
import {completeFromList} from "@codemirror/autocomplete";
import {tags} from "@lezer/highlight";
import katex from "katex";

const theme=EditorView.theme({
 "&":{backgroundColor:"#0B0F14",color:"#F5F3EE",fontSize:"13px",border:"1px solid #303A46",borderRadius:"8px",overflow:"hidden"},
 ".cm-scroller":{fontFamily:"Consolas, DejaVu Sans Mono, monospace",minHeight:"300px",maxHeight:"560px",overflow:"auto",lineHeight:"1.65"},
 ".cm-content":{caretColor:"#F6D365",padding:"10px 0"},
 ".cm-gutters":{backgroundColor:"#151B23",color:"#AAB4C0",borderRight:"1px solid #303A46"},
 ".cm-activeLine,.cm-activeLineGutter":{backgroundColor:"#25251D"},
 ".cm-cursor":{borderLeftColor:"#F6D365"},
 ".cm-selectionBackground,.cm-focused .cm-selectionBackground, ::selection":{backgroundColor:"#4D432A !important"},
 ".cm-tooltip":{backgroundColor:"#151B23",color:"#F5F3EE",border:"1px solid #303A46"},
 ".cm-tooltip-autocomplete ul li[aria-selected]":{backgroundColor:"#D4AF37",color:"#0B0F14"}
},{dark:true});
const highlight=HighlightStyle.define([
 {tag:[tags.keyword,tags.typeName,tags.modifier],color:"#F6D365"},
 {tag:[tags.function(tags.variableName),tags.function(tags.definition(tags.variableName))],color:"#82B8EF"},
 {tag:[tags.number,tags.bool,tags.literal],color:"#D4AF37"},
 {tag:[tags.string,tags.character],color:"#68C69A"},
 {tag:tags.comment,color:"#AAB4C0",fontStyle:"italic"},
 {tag:tags.operator,color:"#C2A7F2"},
 {tag:tags.meta,color:"#FF777D"}
]);
export function mountEditor(parent,initial,onChange,terms=[]){
 const keywords=terms.filter(t=>/^[A-Za-z_]\w*$/.test(t[0])).map(t=>({label:t[0],type:t[1]==="Matemática"?"function":"keyword",detail:t[2],info:t[3]}));
 let syncing=false;
 const view=new EditorView({parent,doc:initial,extensions:[basicSetup,cpp(),theme,syntaxHighlighting(highlight),cppLanguage.data.of({autocomplete:completeFromList(keywords)}),EditorView.contentAttributes.of({"aria-label":"Editor de código C avançado",spellcheck:"false",autocapitalize:"off",autocomplete:"off"}),EditorView.updateListener.of(u=>{if(u.docChanged&&!syncing)onChange(u.state.doc.toString());})]});
 return {setValue(value){if(view.state.doc.toString()===value)return;syncing=true;try{view.dispatch({changes:{from:0,to:view.state.doc.length,insert:value}});}finally{syncing=false;}},getValue(){return view.state.doc.toString();},refresh(){view.requestMeasure();},focus(){view.focus();}};
}
export function renderMath(tex,element){katex.render(tex,element,{displayMode:true,throwOnError:false,trust:false,output:"htmlAndMathml"});}

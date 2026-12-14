// Supabase compartilhado por todo o app (um único cliente)
import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm";
import {supabaseConfig as C} from "./supabase-config.js";
export const sbp=(async()=>{
 if(!C||!C.url||!C.anonKey||String(C.anonKey).startsWith("COLE"))return null;
 try{
  const sb=createClient(C.url,C.anonKey);
  const {data:{session}}=await sb.auth.getSession();          // mantém o professor logado, se já havia sessão
  if(!session){const {error}=await sb.auth.signInAnonymously();if(error)throw error} // aluno: sem login (anônimo)
  return {sb};
 }catch(e){return {erro:e}}
})();

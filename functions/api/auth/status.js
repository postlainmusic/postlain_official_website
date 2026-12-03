import {json,isHost,ready} from "../../../lib/postlain-id.mjs";
export const onRequestGet=({request,env})=>isHost(request)?json({provider:"google",ready:ready(env)}):json({error:"wrong_host"},403);

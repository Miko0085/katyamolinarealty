import { handle } from '../../../../server/idx/bridge.mjs';
export const onRequest = ({request,env,params}) => handle(request,env,'property',params.id);

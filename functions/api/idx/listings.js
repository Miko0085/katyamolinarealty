import { handle } from '../../../server/idx/bridge.mjs';
export const onRequest = ({request,env}) => handle(request,env,'listings');

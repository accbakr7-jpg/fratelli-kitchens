// Retired. Old tabs must never upload a photo or consume provider credits.
Deno.serve(req => {
 const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, OPTIONS","Access-Control-Allow-Headers":"content-type","Cache-Control":"no-store"};
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 return Response.json({ready:false},{status:req.method==="GET"?200:410,headers});
});

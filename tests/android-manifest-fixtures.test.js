const test=require('node:test'),assert=require('node:assert/strict');
const {binaryXml}=require('./helpers/binary-xml');
const {parseBinaryManifest}=require('../src/modules/android/binary-manifest');
test('text fixtures retain provider authority declarations and complete bootstrap permissions',()=>{
 const provider=require('./fixtures/android-framework-services/manifests/providers.xml.tree.json');
 const metadata=parseBinaryManifest(binaryXml(provider.tree,true,provider.resourceIds));
 assert.equal(metadata.packageName,'owned.providers');
 assert.equal(metadata.applicationProviders.length,4);
 const bootstrap=require('./fixtures/android-activity-bootstrap/AndroidManifest.xml.tree.json');
 const permissions=parseBinaryManifest(binaryXml(bootstrap.tree,true,bootstrap.resourceIds)).permissions;
 assert.deepEqual(permissions,['android.permission.INTERNET','android.permission.POST_NOTIFICATIONS','android.permission.ACCESS_FINE_LOCATION','android.permission.CAMERA']);
});

test('launch activity falls back from LAUNCHER to INFO to MAIN',()=>{
 const action={name:'action',attrs:{name:'android.intent.action.MAIN'},children:[]};
 const activity=(name,category,attrs={},element='activity')=>({name:element,attrs:{name,...attrs},
  children:[{name:'intent-filter',attrs:{},children:[action,...(category?[{name:'category',attrs:{name:'android.intent.category.'+category},children:[]}]:[])]}]});
 const base={name:'manifest',attrs:{':package':'owned.launchers'},children:[]};
 const inspect=(children,attrs={})=>parseBinaryManifest(binaryXml({...base,children:[{name:'application',attrs,children}]})).launchers;
 const main=activity('.Main');
 const info=activity('.Info','INFO',{targetActivity:'.Main'},'activity-alias');
 const launcher=activity('.Launcher','LAUNCHER');
 const disabled=activity('.Disabled','LAUNCHER',{enabled:false});
 const privateInfo=activity('.Private','INFO',{exported:false});
 assert.deepEqual(inspect([main,info,launcher]),[{name:'owned.launchers.Launcher',activity:'owned.launchers.Launcher'}]);
 assert.deepEqual(inspect([main,disabled,privateInfo,info]),[{name:'owned.launchers.Info',activity:'owned.launchers.Main'}]);
 assert.deepEqual(inspect([main,disabled,privateInfo]),[{name:'owned.launchers.Main',activity:'owned.launchers.Main'}]);
 assert.deepEqual(inspect([main,info],{enabled:false}),[]);
});

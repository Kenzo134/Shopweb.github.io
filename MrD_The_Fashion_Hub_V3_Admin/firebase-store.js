import {firebaseConfig} from './firebase-config.js';
const sdk='https://www.gstatic.com/firebasejs/13.5.1/';
export function isConfigured(){return ['apiKey','authDomain','projectId','appId'].every(k=>typeof firebaseConfig[k]==='string'&&firebaseConfig[k].trim()&&!firebaseConfig[k].includes('PASTE_'))}
export async function connectStore({adminSession=false}={}){
  if(!isConfigured())throw new Error('Firebase is not configured. Follow SETUP_FIREBASE.md to connect the shared database.');
  const [appSDK,authSDK,dbSDK]=await Promise.all([import(sdk+'firebase-app.js'),import(sdk+'firebase-auth.js'),import(sdk+'firebase-firestore.js')]);
  const app=appSDK.initializeApp(firebaseConfig),auth=authSDK.getAuth(app),db=dbSDK.getFirestore(app);
  if(adminSession) await authSDK.setPersistence(auth,authSDK.browserSessionPersistence);
  const doc=(col,id)=>dbSDK.doc(db,col,id);
  async function verifiedUser(){const u=auth.currentUser;if(!u)throw new Error('Please sign in first.');await authSDK.reload(u);await authSDK.getIdToken(u,true);if(!u.emailVerified)throw new Error('Verify your email address before placing an order.');return u}
  function requireUser(){if(!auth.currentUser)throw new Error('Please sign in first.');return auth.currentUser}
  return {
    get user(){return auth.currentUser},
    onAuth: fn=>authSDK.onAuthStateChanged(auth,fn),
    signIn:(email,password)=>authSDK.signInWithEmailAndPassword(auth,email,password),
    async register(email,password){const credential=await authSDK.createUserWithEmailAndPassword(auth,email,password);return credential.user},
    logout:()=>authSDK.signOut(auth),
    resetPassword:email=>authSDK.sendPasswordResetEmail(auth,email),
    async sendVerification(){await authSDK.sendEmailVerification(requireUser())},
    refreshUser:async()=>{const u=requireUser();await authSDK.reload(u);await authSDK.getIdToken(u,true);return u},
    async readProfile(){const u=requireUser();const snap=await dbSDK.getDoc(doc('profiles',u.uid));return snap.exists()?snap.data():null},
    async saveProfile(profile){const u=requireUser();await dbSDK.setDoc(doc('profiles',u.uid),{firstName:profile.firstName,lastName:profile.lastName,phone:profile.phone||'',email:u.email,updatedAt:dbSDK.serverTimestamp()})},
    async createOrder(order){const u=await verifiedUser();const ref=dbSDK.doc(dbSDK.collection(db,'orders'));await dbSDK.setDoc(ref,{...order,customerUid:u.uid,email:u.email,status:'pending',paymentStatus:'unpaid',confirmedTotal:null,customerNote:'',createdAt:dbSDK.serverTimestamp(),updatedAt:dbSDK.serverTimestamp()});return ref.id},
    listenCustomerOrders(fn,error){const u=requireUser();return dbSDK.onSnapshot(dbSDK.query(dbSDK.collection(db,'orders'),dbSDK.where('customerUid','==',u.uid),dbSDK.limit(100)),{includeMetadataChanges:true},s=>fn(s.docs.map(d=>({id:d.id,...d.data(),_pending:d.metadata.hasPendingWrites}))),error)},
    async isAdmin(){const u=await verifiedUser();return (await dbSDK.getDocFromServer(doc('admins',u.uid))).exists()},
    listenOrders(fn,error){return dbSDK.onSnapshot(dbSDK.query(dbSDK.collection(db,'orders'),dbSDK.orderBy('createdAt','desc'),dbSDK.limit(100)),{includeMetadataChanges:true},s=>fn(s.docs.map(d=>({id:d.id,...d.data(),_pending:d.metadata.hasPendingWrites})),s.metadata.fromCache),error)},
    listenProfiles(fn,error){return dbSDK.onSnapshot(dbSDK.query(dbSDK.collection(db,'profiles'),dbSDK.orderBy('updatedAt','desc'),dbSDK.limit(100)),{includeMetadataChanges:true},s=>fn(s.docs.map(d=>({id:d.id,...d.data()})),s.metadata.fromCache),error)},
    async updateOrder(id,{status,paymentStatus,confirmedTotal,customerNote}){await dbSDK.updateDoc(doc('orders',id),{status,paymentStatus,confirmedTotal,customerNote,updatedAt:dbSDK.serverTimestamp()})}
  }
}
export function friendlyError(err){
  switch(err?.code){
    case 'auth/invalid-credential':case 'auth/wrong-password':case 'auth/user-not-found':return 'Incorrect email or password.';
    case 'auth/email-already-in-use':return 'This email already has an account. Please sign in or reset your password.';
    case 'auth/weak-password':return 'Use a stronger password (at least 6 characters, or the configured minimum).';
    case 'auth/invalid-email':return 'Enter a valid email address.';
    case 'auth/too-many-requests':return 'Too many attempts. Please wait and try again.';
    case 'auth/operation-not-allowed':return 'Enable Email/Password sign-in in Firebase Authentication.';
    case 'permission-denied':case 'firestore/permission-denied':return 'Access denied. Check your account, email verification and published Firestore security rules.';
    case 'unavailable':case 'auth/network-request-failed':return 'The service is temporarily unavailable. Check your internet connection.';
    default:return err?.message||'Something went wrong. Please try again.';
  }
}

const firebaseConfig = {
  apiKey: "AIzaSyB5S6uvVMQHLRfK_YfCyyVma2jctV3JB5Q",
  authDomain: "tiktok-counter-akowd.firebaseapp.com",
  projectId: "tiktok-counter-akowd",
  storageBucket: "tiktok-counter-akowd.firebasestorage.app",
  messagingSenderId: "820019798397",
  appId: "1:820019798397:web:4d2c1ab062d25efe9a6c14"
};

const APP_DATA_KEYS = [
  "ttTrackerSettings",
  "ttTrackerHistory",
  "ttTrackerVersion",
  "ttTrackerActiveUsername",
  "ttTrackerTrash",
  "ttTrackerLangChosen",
  "ttVideoHistory",
  "ttReadMessages"
];
const SYNC_STATE_KEY = "cloudSyncState";
const $ = id => document.getElementById(id);
const refs = {
  modal: $("authModal"),
  status: $("authStatus"),
  cloudStatus: $("cloudStatus"),
  cloudTitle: $("cloudTitle"),
  cloudAvatar: $("cloudAvatar"),
  signedOut: $("authSignedOut"),
  signedIn: $("authSignedIn"),
  profile: $("authProfile"),
  form: $("authForm"),
  nameField: $("authNameField"),
  name: $("authDisplayName"),
  email: $("authEmailInput"),
  password: $("authPasswordInput"),
  loginTab: $("authLoginTab"),
  createTab: $("authCreateTab"),
  submit: $("authSubmitBtn"),
  footnote: $("authFootnote")
};

let sdk;
let auth;
let db;
let currentUser = null;
let createAccount = false;
let restoring = false;
let debounceTimer = 0;
let localRevision = 0;
let localUpdatedAt = 0;
let localOwnerUid = "";
let localKeyUpdatedAt = {};
let latestCloudUpdatedAt = 0;
let online = navigator.onLine;

function setMessage(message, isError = false) {
  refs.status.textContent = message;
  refs.status.classList.toggle("error", isError);
}

function setCloudStatus(message, kind = "") {
  refs.cloudStatus.textContent = message;
  refs.cloudStatus.classList.toggle("error", kind === "error");
}

function openModal() {
  refs.modal.classList.add("open");
  refs.modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  refs.modal.classList.remove("open");
  refs.modal.setAttribute("aria-hidden", "true");
  refs.password.value = "";
}

function setAuthMode(makeAccount) {
  createAccount = makeAccount;
  refs.nameField.hidden = !makeAccount;
  refs.name.required = makeAccount;
  refs.password.autocomplete = makeAccount ? "new-password" : "current-password";
  refs.submit.textContent = makeAccount ? "إنشاء الحساب" : "تسجيل الدخول";
  refs.loginTab.classList.toggle("active", !makeAccount);
  refs.createTab.classList.toggle("active", makeAccount);
  refs.loginTab.setAttribute("aria-selected", String(!makeAccount));
  refs.createTab.setAttribute("aria-selected", String(makeAccount));
  setMessage("");
}

function safePhotoURL(value) {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function setAvatar(container, photoURL) {
  container.replaceChildren();
  const src = safePhotoURL(photoURL);
  if (!src) {
    container.textContent = "♪";
    return;
  }
  const image = document.createElement("img");
  image.alt = "";
  image.referrerPolicy = "no-referrer";
  image.src = src;
  image.addEventListener("error", () => {
    container.replaceChildren();
    container.textContent = "♪";
  }, { once: true });
  container.appendChild(image);
}

function renderUser(user) {
  refs.signedOut.hidden = Boolean(user);
  refs.signedIn.hidden = !user;
  refs.profile.hidden = !user;
  if (!user) {
    refs.cloudTitle.textContent = "زائر";
    setAvatar(refs.cloudAvatar, "");
    refs.cloudStatus.textContent = online
      ? "بياناتك محفوظة على هذا الجهاز؛ سجّل الدخول للحفظ السحابي."
      : "غير متصل؛ بياناتك محفوظة محليًا وستبقى كما هي.";
    refs.footnote.textContent = "يمكنك استخدام التطبيق كزائر؛ تبقى البيانات محلية حتى تسجيل الدخول. لا تحفظ كلمة المرور في التطبيق.";
    return;
  }
  const name = user.displayName || user.email || "حساب";
  refs.cloudTitle.textContent = name;
  refs.cloudAvatar.replaceChildren();
  setAvatar(refs.cloudAvatar, user.photoURL);
  refs.authName.textContent = name;
  refs.authEmail.textContent = user.email || "";
  setAvatar($("authAvatar"), user.photoURL);
  refs.footnote.textContent = "بيانات العداد فقط تُزامن لهذا الحساب. سجل الحسابات المحفوظة يبقى محليًا على الجهاز.";
}

function authErrorMessage(error) {
  const code = error && error.code;
  const detail = String(error && error.message || "").toLowerCase();
  if (detail.includes("disallowed_useragent")) {
    return "يرفض Google تسجيل الدخول من نافذة WebView هذه. افتح التطبيق في المتصفح أو استخدم البريد وكلمة المرور.";
  }
  const messages = {
    "auth/invalid-email": "صيغة البريد الإلكتروني غير صحيحة.",
    "auth/user-not-found": "تعذّر تسجيل الدخول بهذه البيانات.",
    "auth/wrong-password": "تعذّر تسجيل الدخول بهذه البيانات.",
    "auth/invalid-credential": "تعذّر تسجيل الدخول بهذه البيانات.",
    "auth/email-already-in-use": "يوجد حساب بهذا البريد؛ سجّل الدخول بدلًا من إنشاء حساب.",
    "auth/weak-password": "كلمة المرور ضعيفة؛ استخدم 6 أحرف على الأقل.",
    "auth/too-many-requests": "محاولات كثيرة؛ انتظر قليلًا ثم حاول مجددًا.",
    "auth/network-request-failed": "تعذّر الاتصال. تحقق من الإنترنت وحاول مجددًا.",
    "auth/operation-not-allowed": "طريقة الدخول هذه غير مفعّلة في إعدادات Firebase.",
    "auth/unauthorized-domain": "هذا النطاق غير معتمد من Firebase. أضف akowdnet-beep.github.io وtiktok-counter-admin.pages.dev وlocalhost إلى Authorized domains.",
    "auth/popup-closed-by-user": "أُغلقت نافذة Google قبل إكمال تسجيل الدخول.",
    "auth/popup-blocked": "حُظرت نافذة Google. اسمح بالنوافذ المنبثقة أو أعد المحاولة من متصفح آخر.",
    "auth/disallowed-useragent": "يرفض Google تسجيل الدخول من نافذة WebView هذه. افتح التطبيق في المتصفح أو استخدم البريد وكلمة المرور.",
    "auth/operation-not-supported-in-this-environment": "هذه البيئة لا تدعم نافذة الدخول. افتح التطبيق في المتصفح أو استخدم البريد وكلمة المرور.",
    "auth/account-exists-with-different-credential": "يوجد حساب بهذا البريد باستخدام طريقة دخول أخرى."
  };
  return messages[code] || "تعذّر إكمال العملية. تحقق من البيانات والاتصال ثم حاول مجددًا.";
}

function readSyncState() {
  try {
    const value = JSON.parse(localStorage.getItem(SYNC_STATE_KEY) || "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

function writeSyncState(uid, updatedAt, keyUpdatedAt = localKeyUpdatedAt) {
  localOwnerUid = uid || "";
  localUpdatedAt = Number(updatedAt) || 0;
  localKeyUpdatedAt = keyUpdatedAt && typeof keyUpdatedAt === "object" ? { ...keyUpdatedAt } : {};
  try {
    localStorage.setItem(SYNC_STATE_KEY, JSON.stringify({
      uid: localOwnerUid,
      updatedAt: localUpdatedAt,
      keyUpdatedAt: localKeyUpdatedAt
    }));
  } catch {
    setCloudStatus("تعذّر حفظ حالة المزامنة محليًا؛ ستبقى البيانات على الجهاز.", "error");
  }
}

function readAppData() {
  const items = {};
  for (const key of APP_DATA_KEYS) {
    try {
      items[key] = localStorage.getItem(key);
    } catch {
      items[key] = null;
    }
  }
  return items;
}

function applyAppData(items) {
  restoring = true;
  try {
    for (const key of APP_DATA_KEYS) {
      const value = items && Object.prototype.hasOwnProperty.call(items, key) ? items[key] : undefined;
      if (typeof value === "string") localStorage.setItem(key, value);
      else if (value === null) localStorage.removeItem(key);
    }
  } finally {
    restoring = false;
  }
}

function dataTimestamp(snapshot) {
  const value = snapshot && snapshot.updatedAtMs;
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function dataRef(uid) {
  return sdk.doc(db, "users", uid, "data", "app");
}

async function persistProfile(user) {
  const ref = sdk.doc(db, "users", user.uid);
  const current = await sdk.getDoc(ref);
  const profile = {
    displayName: user.displayName || "",
    email: user.email || "",
    photoURL: safePhotoURL(user.photoURL),
    provider: user.providerData.find(item => item.providerId !== "firebase")?.providerId || "password",
    lastLoginAt: sdk.serverTimestamp(),
    updatedAt: sdk.serverTimestamp()
  };
  if (!current.exists()) profile.createdAt = sdk.serverTimestamp();
  await sdk.setDoc(ref, profile, { merge: true });
}

async function applyRemoteSnapshot(snapshot, uid) {
  if (currentUser?.uid !== uid) return;
  const remoteTime = dataTimestamp(snapshot);
  const previousItems = readAppData();
  const nextItems = snapshot.items || {};
  const changed = APP_DATA_KEYS.some(key => {
    const remoteValue = Object.prototype.hasOwnProperty.call(nextItems, key) ? nextItems[key] : undefined;
    return remoteValue !== undefined && previousItems[key] !== remoteValue;
  });
  applyAppData(snapshot.items);
  latestCloudUpdatedAt = remoteTime;
  writeSyncState(uid, remoteTime, snapshot.keyUpdatedAt || {});
  setCloudStatus("تمت استعادة أحدث نسخة سحابية.");
  if (changed) window.location.reload();
}

async function saveSnapshot(uid, revision, updatedAt) {
  const ref = dataRef(uid);
  const localItems = readAppData();
  const localTimes = { ...localKeyUpdatedAt };
  const result = await sdk.runTransaction(db, async transaction => {
    const remote = await transaction.get(ref);
    const remoteData = remote.exists() ? remote.data() : null;
    const remoteItems = remoteData?.items || {};
    const remoteTimes = remoteData?.keyUpdatedAt || {};
    const mergedItems = {};
    const mergedTimes = {};
    let mergedUpdatedAt = updatedAt;
    for (const key of APP_DATA_KEYS) {
      const localTime = Number(localTimes[key]) || localUpdatedAt || updatedAt;
      const remoteTime = Number(remoteTimes[key]) || dataTimestamp(remoteData);
      const remoteHasValue = Object.prototype.hasOwnProperty.call(remoteItems, key);
      const remoteIsNewer = remoteHasValue && remoteTime >= localTime;
      mergedItems[key] = remoteIsNewer ? remoteItems[key] : localItems[key];
      mergedTimes[key] = remoteIsNewer ? remoteTime : localTime;
      mergedUpdatedAt = Math.max(mergedUpdatedAt, mergedTimes[key]);
    }
    transaction.set(ref, {
      items: mergedItems,
      keyUpdatedAt: mergedTimes,
      updatedAtMs: mergedUpdatedAt,
      updatedAt: sdk.serverTimestamp()
    });
    return { saved: true, items: mergedItems, keyUpdatedAt: mergedTimes, updatedAtMs: mergedUpdatedAt };
  });
  if (currentUser?.uid !== uid) return false;
  if (revision !== localRevision) {
    latestCloudUpdatedAt = Math.max(latestCloudUpdatedAt, result.updatedAtMs);
    return false;
  }
  const localChanged = APP_DATA_KEYS.some(key => result.items[key] !== localItems[key]);
  if (localChanged) {
    await applyRemoteSnapshot(result, uid);
    return true;
  }
  latestCloudUpdatedAt = result.updatedAtMs;
  writeSyncState(uid, result.updatedAtMs, result.keyUpdatedAt);
  if (revision === localRevision) setCloudStatus("تم الحفظ السحابي.");
  return true;
}

async function synchronize(uid, force = false) { if(currentUser&&!currentUser.emailVerified){setMessage("تحقق من بريدك أولًا: افتح رابط التحقق المرسل إلى "+(currentUser.email||"بريدك")+" ثم أعد تسجيل الدخول. المزامنة متوقفة حتى التحقق.",true);return;}
  if (!uid || currentUser?.uid !== uid || !online || !db) {
    if (!online) setCloudStatus("غير متصل؛ التغييرات محفوظة محليًا وستُزامن عند عودة الاتصال.");
    return;
  }
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = 0;
  }
  setCloudStatus("جارٍ حفظ التغييرات…");
  const revision = localRevision;
  const updatedAt = Math.max(Date.now(), latestCloudUpdatedAt + 1, localUpdatedAt + 1);
  try {
    const saved = await saveSnapshot(uid, revision, updatedAt);
    if (localRevision !== revision && currentUser?.uid === uid) {
      scheduleSync();
    }
    if (force && saved) setMessage("تم حفظ بيانات التطبيق.");
  } catch {
    setCloudStatus("تعذّر الحفظ السحابي. تحقق من الاتصال وإعدادات Firestore ثم حاول مجددًا.", "error");
    if (force) setMessage("تعذّر الحفظ. بياناتك المحلية لم تُحذف.", true);
  }
}

function scheduleSync() {
  if (!currentUser || !online || restoring) return;
  setCloudStatus("جارٍ حفظ التغييرات…");
  if (debounceTimer) clearTimeout(debounceTimer);
  const uid = currentUser.uid;
  debounceTimer = setTimeout(() => {
    debounceTimer = 0;
    if (currentUser?.uid === uid) synchronize(uid);
  }, 900);
}

async function restoreFromCloud() {
  if (!currentUser) return;
  if (!window.confirm("سيتم استبدال بيانات العداد المحلية بالنسخة السحابية. سجل الحسابات المحفوظة لن يتغير. متابعة؟")) return;
  const uid = currentUser.uid;
  setMessage("جارٍ استعادة البيانات…");
  try {
    const snapshot = await sdk.getDoc(dataRef(uid));
    if (currentUser?.uid !== uid) return;
    if (!snapshot.exists()) {
      setMessage("لا توجد نسخة سحابية لهذا الحساب بعد.");
      return;
    }
    await applyRemoteSnapshot(snapshot.data(), uid);
    setMessage("تمت استعادة البيانات السحابية.");
  } catch {
    setMessage("تعذّرت الاستعادة. تحقق من الاتصال وإعدادات Firestore.", true);
  }
}

async function handleUser(user) {
  const initialRevision = localRevision;
  currentUser = user;
  renderUser(user);
  if (!user) {
    const previous = readSyncState();
    localOwnerUid = typeof previous.uid === "string" ? previous.uid : "";
    localUpdatedAt = Number(previous.updatedAt) || 0;
    setMessage("");
    return;
  }
  const previous = readSyncState();
  const hasLocalChanges = previous.uid === user.uid && Number(previous.updatedAt) > 0;
  localOwnerUid = hasLocalChanges ? user.uid : "";
  localUpdatedAt = hasLocalChanges ? Number(previous.updatedAt) : 0;
  localKeyUpdatedAt = hasLocalChanges && previous.keyUpdatedAt && typeof previous.keyUpdatedAt === "object"
    ? { ...previous.keyUpdatedAt }
    : {};
  setCloudStatus(online ? "جارٍ تحميل بيانات الحساب…" : "غير متصل؛ بيانات هذا الجهاز محفوظة محليًا.");
  try {
    await persistProfile(user);
    if (currentUser?.uid !== user.uid) return;
    const ref = dataRef(user.uid);
    const remote = await sdk.getDoc(ref);
    if (currentUser?.uid !== user.uid) return;
    if (remote.exists()) {
      const remoteData = remote.data();
      const remoteTime = dataTimestamp(remoteData);
      if (hasLocalChanges || initialRevision !== localRevision) {
        const timestamp = Math.max(localUpdatedAt, Date.now(), remoteTime + 1);
        await saveSnapshot(user.uid, localRevision, timestamp);
      } else {
        await applyRemoteSnapshot(remoteData, user.uid);
      }
    } else {
      await synchronize(user.uid, true);
    }
  } catch {
    setCloudStatus("تعذّر تحميل أو حفظ البيانات السحابية. بياناتك المحلية لم تتغير.", "error");
  }
}

async function initializeFirebase() {
  try {
    const version = "11.6.0";
    const [appSdk, authSdk, firestoreSdk] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-firestore.js`)
    ]);
    sdk = { ...appSdk, ...authSdk, ...firestoreSdk };
    const app = sdk.initializeApp(firebaseConfig);
    auth = sdk.getAuth(app);
    db = sdk.getFirestore(app);
    try {
      await sdk.setPersistence(auth, sdk.browserLocalPersistence);
    } catch {
      setCloudStatus("تعذّر تفعيل استمرار الجلسة؛ سجّل الدخول مجددًا عند فتح التطبيق.", "error");
    }
    let redirectErrorMessage = "";
    const redirectResult = await sdk.getRedirectResult(auth).catch(error => {
      redirectErrorMessage = authErrorMessage(error);
      return null;
    });
    sdk.onAuthStateChanged(auth, user => {
      handleUser(user).catch(() => setCloudStatus("تعذّرت استعادة حالة الحساب.", "error"));
      if (redirectErrorMessage) {
        setMessage(redirectErrorMessage, true);
        redirectErrorMessage = "";
      } else if (redirectResult?.user) {
        setMessage("تم تسجيل الدخول باستخدام Google.");
      }
    }, () => setCloudStatus("تعذّرت استعادة حالة الحساب.", "error"));
    window.ttLoadAnnouncements = async () => {
      const outcomes = await Promise.allSettled([
        sdk.getDoc(sdk.doc(db, "app_config", "main")),
        sdk.getDocs(sdk.query(
          sdk.collection(db, "announcements"),
          sdk.where("enabled", "==", true)
        ))
      ]);
      const announcements = [];
      const errors = [];
      const add = (id, value, requireEnabled = false) => {
        if (!value || typeof value !== "object" ||
            (requireEnabled && value.enabled !== true) ||
            value.enabled === false || value.active === false || value.isActive === false) return;
        const title = value.title || value.heading ||
          (value.title_ar || value.title_en ? { ar: value.title_ar, en: value.title_en } : "");
        const body = value.body || value.message || value.text || value.description || value.content ||
          (value.body_ar || value.body_en ? { ar: value.body_ar, en: value.body_en } : "");
        if (!title && !body) return;
        announcements.push({
          ...value,
          id: "firestore:" + id,
          title: title || { ar: "إعلان", en: "Announcement" },
          body,
          date: value.date || value.createdAt?.toDate?.()?.toLocaleDateString?.("ar") || "",
          url: value.url || value.link || "",
          buttonText: value.buttonText || value.actionText || "",
          icon: value.icon || "📢"
        });
      };
      if (outcomes[0].status === "fulfilled") {
        const config = outcomes[0].value;
        if (config.exists()) {
          const data = config.data();
          const values = data.announcements || data.messages || data.announcement;
          if (Array.isArray(values)) values.forEach((item, index) => add(item?.id || index, item));
          else if (values && typeof values === "object") {
            if (values.title || values.body || values.message || values.text) add("main", values);
            else Object.entries(values).forEach(([id, item]) => add(id, item));
          }
          if (data.title || data.body || data.message || data.text) add("main", data);
        }
      } else {
        errors.push(outcomes[0].reason);
      }
      if (outcomes[1].status === "fulfilled") {
        outcomes[1].value.forEach(item => add(item.id, item.data(), true));
      } else {
        errors.push(outcomes[1].reason);
      }
      return { announcements, errors };
    };
    window.dispatchEvent(new Event("tt-announcements-ready"));
  } catch {
    setCloudStatus("خدمة الحساب غير متاحة الآن؛ يمكنك متابعة استخدام التطبيق محليًا.", "error");
  }
}

refs.form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!auth || !sdk) {
    setMessage("خدمة الحساب غير متاحة الآن؛ حاول مجددًا لاحقًا.", true);
    return;
  }
  const email = refs.email.value.trim();
  const password = refs.password.value;
  const displayName = refs.name.value.trim();
  if (!email || !password || (createAccount && !displayName)) {
    setMessage("أكمل الحقول المطلوبة.", true);
    return;
  }
  const confirmPw=document.getElementById("authConfirmPassword");if(createAccount&&confirmPw&&confirmPw.value!==password){setMessage("كلمتا المرور غير متطابقتين.",true);return;} refs.submit.disabled = true;
  setMessage(createAccount ? "جارٍ إنشاء الحساب…" : "جارٍ تسجيل الدخول…");
  try {
    if (createAccount) {
      const credential = await sdk.createUserWithEmailAndPassword(auth, email, password); try{await sdk.sendEmailVerification(auth.currentUser);}catch(e){} setMessage("تم إنشاء الحساب. أرسلنا رابط تحقق إلى بريدك؛ افتح الرابط ثم سجّل الدخول لتفعيل المزامنة.");
      await sdk.updateProfile(credential.user, { displayName });
      await persistProfile(credential.user);
    } else {
      await sdk.signInWithEmailAndPassword(auth, email, password);
    }
    refs.password.value = "";
  } catch (error) {
    setMessage(authErrorMessage(error), true);
  } finally {
    refs.submit.disabled = false;
  }
});

window.__nativeGoogleResult = async (idToken) => { try { const cred = sdk.GoogleAuthProvider.credential(idToken); await sdk.signInWithCredential(auth, cred); setMessage("تم تسجيل الدخول بـ Google بنجاح."); } catch(e) { setMessage(authErrorMessage(e), true); } };
$("authGoogleBtn").style.display="none"; $("authGoogleBtn").addEventListener("click", async () => { setMessage("تسجيل الدخول بالبريد فقط.",true); return;
  if (!auth || !sdk) {
    setMessage("خدمة الحساب غير متاحة الآن؛ حاول مجددًا لاحقًا.", true);
    return;
  }
  const provider = new sdk.GoogleAuthProvider();
  const userAgent = navigator.userAgent || "";
  const androidWebView = /Android/i.test(userAgent) &&
    (/\bwv\b|;\s*wv\)|Version\/[\d.]+.*Chrome\/[\d.]+.*Mobile/i.test(userAgent));
  const hasNativeBridge = Boolean(window.AndroidBridge || window.Android || window.TikTokCounterAndroid ||
    window.ReactNativeWebView || window.webkit?.messageHandlers);
  if (androidWebView && !hasNativeBridge) {
    setMessage("لا يمكن لـ Google تسجيل الدخول داخل WebView على Android. استخدم البريد وكلمة المرور، أو افتح رابط التطبيق في Chrome.", true);
    return;
  }
  const mobileOrWebView = /Android|iPhone|iPad|iPod|Mobile|;\s*wv\)|\bwv\b|FBAN|FBAV|Instagram|TikTok/i.test(userAgent);
  try {
    if (mobileOrWebView) {
      setMessage("جارٍ تحويلك إلى Google لتسجيل الدخول…");
      await sdk.signInWithRedirect(auth, provider);
    } else {
      await sdk.signInWithPopup(auth, provider);
    }
  } catch (error) {
    setMessage(authErrorMessage(error), true);
  }
});

$("authResetBtn").addEventListener("click", async () => {
  if (!auth || !sdk) {
    setMessage("خدمة الحساب غير متاحة الآن؛ حاول مجددًا لاحقًا.", true);
    return;
  }
  const email = refs.email.value.trim();
  if (!email) {
    setMessage("أدخل بريدك الإلكتروني أولًا.", true);
    refs.email.focus();
    return;
  }
  try {
    await sdk.sendPasswordResetEmail(auth, email);
    setMessage("إذا كان البريد مسجلًا، فستصلك رسالة لاستعادة كلمة المرور.");
  } catch (error) {
    setMessage(authErrorMessage(error), true);
  }
});

$("authSaveBtn").addEventListener("click", () => currentUser && synchronize(currentUser.uid, true));
$("authRestoreBtn").addEventListener("click", restoreFromCloud);
$("authSignOutBtn").addEventListener("click", async () => {
  if (!auth || !sdk) return;
  try {
    await sdk.signOut(auth);
    setMessage("تم تسجيل الخروج؛ بقيت بياناتك المحلية على الجهاز.");
    closeModal();
  } catch {
    setMessage("تعذّر تسجيل الخروج. حاول مجددًا.", true);
  }
});
$("accountOpenBtn").addEventListener("click", openModal);
$("authClose").addEventListener("click", closeModal);
$("authModal").addEventListener("click", event => {
  if (event.target === refs.modal) closeModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && refs.modal.classList.contains("open")) closeModal();
});
refs.loginTab.addEventListener("click", () => setAuthMode(false));
refs.createTab.addEventListener("click", () => setAuthMode(true));
function markLocalChange(key) {
  if (restoring) return;
  localRevision++;
  const uid = localOwnerUid || currentUser?.uid || "";
  localUpdatedAt = Math.max(Date.now(), latestCloudUpdatedAt + 1, localUpdatedAt + 1);
  if (APP_DATA_KEYS.includes(key)) localKeyUpdatedAt[key] = localUpdatedAt;
  writeSyncState(uid, localUpdatedAt);
  scheduleSync();
}
window.addEventListener("tt-local-data-change", event => markLocalChange(event.detail?.key));
window.addEventListener("storage", event => {
  if (APP_DATA_KEYS.includes(event.key)) markLocalChange(event.key);
});
window.addEventListener("online", () => {
  online = true;
  if (currentUser) handleUser(currentUser);
  else renderUser(null);
});
window.addEventListener("offline", () => {
  online = false;
  setCloudStatus("غير متصل؛ التغييرات محفوظة محليًا وستُزامن عند عودة الاتصال.");
});

setAuthMode(false);
renderUser(null);
initializeFirebase();

window.__resendVerification=async()=>{try{if(auth&&sdk&&auth.currentUser){await sdk.sendEmailVerification(auth.currentUser);setMessage("أعدنا إرسال رابط التحقق إلى بريدك.");}}catch(e){setMessage(authErrorMessage(e),true)}};

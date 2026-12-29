// "Separate plugins and settings": this Aliucord gets a folder of its own, instead
// of the one that every Aliucord on the phone shares. Used after dex.js,
// disassemble.js, assemble.js and dex-writer.js.
"use strict";

const INJECTOR_CLASS = "Lcom/aliucord/injector/Injector;";
const FOLDER_CLASS = "Lcom/github/yutaplug/patcher/SeparateFolder;";
const STORAGE_CALL = "Landroid/os/Environment;->getExternalStorageDirectory()Ljava/io/File;";

// Aliucord uses the "Aliucord" folder of what Android says is the phone's storage.
// The injector asks for that first and gets a folder named after the package.
// Aliucord itself is downloaded later and updates itself, so it can't be changed
// here: a hook gives its Constants the same folder. Everything else that asks,
// like Discord sharing files, still gets the real storage.
function folderClass(packageName) {
  return `.class public final ${FOLDER_CLASS}
.super Lde/robv/android/xposed/XC_MethodHook;

.field private final folder:Ljava/io/File;

.method private constructor <init>(Ljava/io/File;)V
    .locals 0
    invoke-direct {p0}, Lde/robv/android/xposed/XC_MethodHook;-><init>()V
    iput-object p1, p0, ${FOLDER_CLASS}->folder:Ljava/io/File;
    return-void
.end method

.method public static get()Ljava/io/File;
    .locals 5
    invoke-static {}, ${STORAGE_CALL}
    move-result-object v0
    new-instance v1, Ljava/io/File;
    const-string v2, "${packageName}"
    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    const-class v0, Landroid/os/Environment;
    const-string v2, "getExternalStorageDirectory"
    const/4 v3, 0x0
    new-array v3, v3, [Ljava/lang/Class;
    invoke-virtual {v0, v2, v3}, Ljava/lang/Class;->getDeclaredMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;
    move-result-object v0
    new-instance v2, ${FOLDER_CLASS}
    invoke-direct {v2, v1}, ${FOLDER_CLASS}-><init>(Ljava/io/File;)V
    invoke-static {v0, v2}, Lde/robv/android/xposed/XposedBridge;->hookMethod(Ljava/lang/reflect/Member;Lde/robv/android/xposed/XC_MethodHook;)Lde/robv/android/xposed/XC_MethodHook$Unhook;
    return-object v1
.end method

.method protected afterHookedMethod(Lde/robv/android/xposed/XC_MethodHook$MethodHookParam;)V
    .locals 5
    new-instance v0, Ljava/lang/Throwable;
    invoke-direct {v0}, Ljava/lang/Throwable;-><init>()V
    invoke-virtual {v0}, Ljava/lang/Throwable;->getStackTrace()[Ljava/lang/StackTraceElement;
    move-result-object v0
    array-length v1, v0
    const/4 v2, 0x0
    :next
    if-ge v2, v1, :done
    aget-object v3, v0, v2
    invoke-virtual {v3}, Ljava/lang/StackTraceElement;->getClassName()Ljava/lang/String;
    move-result-object v3
    const-string v4, "com.aliucord.Constants"
    invoke-virtual {v4, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v3
    if-eqz v3, :other
    iget-object v0, p0, ${FOLDER_CLASS}->folder:Ljava/io/File;
    invoke-virtual {p1, v0}, Lde/robv/android/xposed/XC_MethodHook$MethodHookParam;->setResult(Ljava/lang/Object;)V
    return-void
    :other
    add-int/lit8 v2, v2, 0x1
    goto :next
    :done
    return-void
.end method`;
}

// Gives a dex file that has to come before the injector's, as it replaces a class
// of it. checkNames made sure that the package name fits in a string.
async function makeSeparateFolder(injector, packageName) {
  const dex = new DexFile(injector);
  const index = dex.findClasses([INJECTOR_CLASS]).get(INJECTOR_CLASS);
  const lines = index === undefined ? [] : new Disassembler(dex).lines(index);
  const calls = lines.filter((line) => line.includes(STORAGE_CALL));
  if (calls.length !== 1) {
    throw new Error("Aliucord changed how it finds its folder, so turn off \"Separate plugins and settings\" for now.");
  }
  const changed = lines.join("\n").replace(STORAGE_CALL, () => `${FOLDER_CLASS}->get()Ljava/io/File;`);
  return new DexWriter([changed, folderClass(packageName)].map((text) => new Assembler(text).class())).write();
}

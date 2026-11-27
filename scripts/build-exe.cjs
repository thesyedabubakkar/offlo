const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { packager } = require('@electron/packager');

async function buildExe() {
  console.log('🚀 [1/4] Ensuring latest production web build...');
  execSync('npm run build', { stdio: 'inherit' });

  console.log('📦 [2/4] Preparing clean Electron staging package...');
  const stagingDir = path.resolve('electron-build-staging');
  if (fs.existsSync(stagingDir)) {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
  fs.mkdirSync(stagingDir, { recursive: true });

  const stagingPkg = {
    name: 'offlo',
    productName: 'Offlo',
    version: '1.0.0',
    description: 'Offlo - Workspaces & Task Boards',
    main: 'main.cjs',
    author: 'Tech Orbit'
  };
  fs.writeFileSync(path.join(stagingDir, 'package.json'), JSON.stringify(stagingPkg, null, 2));

  // Copy main process
  fs.copyFileSync(path.resolve('electron', 'main.cjs'), path.join(stagingDir, 'main.cjs'));

  // Copy dist web distribution
  fs.cpSync(path.resolve('dist'), path.join(stagingDir, 'dist'), { recursive: true });

  // Copy public assets & icons
  fs.cpSync(path.resolve('public'), path.join(stagingDir, 'public'), { recursive: true });

  console.log('⚡ [3/4] Packaging native Windows executable (Offlo.exe)...');
  // Stop existing Offlo.exe process if running to prevent file locking
  try {
    if (process.platform === 'win32') {
      execSync('taskkill /F /IM Offlo.exe', { stdio: 'ignore' });
    }
  } catch {}

  const outDir = path.resolve('dist-electron');
  const iconPath = path.resolve('public', 'favicon.ico');

  const appPaths = await packager({
    dir: stagingDir,
    name: 'Offlo',
    platform: 'win32',
    arch: 'x64',
    out: outDir,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    overwrite: true,
    prune: true,
    appCopyright: 'Copyright © 2026 Tech Orbit',
    win32metadata: {
      CompanyName: 'Tech Orbit',
      FileDescription: 'Offlo - Workspaces & Task Boards Desktop Application',
      OriginalFilename: 'Offlo.exe',
      ProductName: 'Offlo',
      InternalName: 'Offlo'
    }
  });

  // Clean staging
  fs.rmSync(stagingDir, { recursive: true, force: true });

  const exePath = path.join(appPaths[0], 'Offlo.exe');
  console.log('\n🎉 [4/4] Offlo Windows Executable generated successfully!');
  console.log(`📁 Native Executable: ${exePath}`);

  // Create or update Desktop shortcut directly pointing to Offlo.exe
  const desktopShortcutPath = path.join(
    process.env.USERPROFILE || 'C:\\Users\\Syed Abubakkar',
    'Desktop',
    'Offlo.lnk'
  );

  try {
    const psScript = `
      $sh = New-Object -ComObject WScript.Shell;
      $shortcut = $sh.CreateShortcut('${desktopShortcutPath.replace(/'/g, "''")}');
      $shortcut.TargetPath = '${exePath.replace(/'/g, "''")}';
      $shortcut.WorkingDirectory = '${path.dirname(exePath).replace(/'/g, "''")}';
      $shortcut.IconLocation = '${exePath.replace(/'/g, "''")},0';
      $shortcut.Description = 'Offlo Desktop Application';
      $shortcut.Save();
    `;
    execSync(`powershell -NoProfile -Command "${psScript.replace(/\n/g, ' ')}"`, { stdio: 'inherit' });
    console.log(`⭐ Created Desktop shortcut: ${desktopShortcutPath}`);
  } catch (err) {
    console.warn('Note: Could not automatically create desktop shortcut:', err.message);
  }

  return exePath;
}

buildExe().catch((err) => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});

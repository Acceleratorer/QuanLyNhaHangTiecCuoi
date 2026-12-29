// Đóng gói bộ cài Windows.
/** @type {import('electron-builder').Configuration} */
module.exports = {
  appId: 'vn.edu.uit.se104.quanlytieccuoi',
  productName: 'Quan Ly Tiec Cuoi',
  directories: { output: 'dist' },
  files: ['out/**', 'package.json'],
  // Thư viện đã gộp trong out/, trả về false để bỏ qua bước thu thập node_modules.
  beforeBuild: () => false,
  win: { target: 'nsis' },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    artifactName: 'QuanLyTiecCuoi-Setup-${version}.${ext}'
  },
  // Tắt các cửa sau của Electron: chạy như Node, NODE_OPTIONS, gỡ lỗi từ dòng lệnh, nạp mã ngoài asar.
  electronFuses: {
    runAsNode: false,
    enableNodeOptionsEnvironmentVariable: false,
    enableNodeCliInspectArguments: false,
    onlyLoadAppFromAsar: true
  }
}

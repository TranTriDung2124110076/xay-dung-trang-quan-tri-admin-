import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { formatCurrency, formatDate } from '../utils/format';

/**
 * Tạo và chia sẻ file Báo cáo Tài chính Tháng định dạng PDF từ dữ liệu thực tế trong Database.
 */
export async function exportMonthlyReportToPdf(payload: any): Promise<string> {
  const { user, month, year, report, transactions } = payload;
  const summary = report?.summary || {};
  const categories = report?.charts?.pie_expense_by_category || [];

  const categoryRowsHtml = categories
    .map(
      (c: any, idx: number) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${c.name}</td>
        <td style="text-align:center;">${c.transaction_count}</td>
        <td style="text-align:right;">${Number(c.total_amount).toLocaleString('vi-VN')} ${summary.primary_currency_symbol || '₫'}</td>
        <td style="text-align:right;">${c.percentage}%</td>
      </tr>`
    )
    .join('');

  const txRowsHtml = (transactions || [])
    .map(
      (t: any, idx: number) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${formatDate(t.transaction_date, true)}</td>
        <td>${t.title || t.category?.name || ''}</td>
        <td>${t.wallet?.name || ''}</td>
        <td style="color:${t.type === 'income' ? '#2E7D32' : '#C62828'}; font-weight:bold;">
          ${t.type === 'income' ? 'Thu (+)' : 'Chi (-)'}
        </td>
        <td style="text-align:right;">${formatCurrency(t.amount, t.currency)}</td>
      </tr>`
    )
    .join('');

  const html = `
  <!DOCTYPE html>
  <html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <style>
      body { font-family: Arial, sans-serif; color: #1E293B; padding: 24px; }
      h1 { color: #1565C0; margin-bottom: 4px; }
      .sub { color: #64748B; font-size: 13px; margin-bottom: 20px; }
      .grid { display: flex; gap: 12px; margin-bottom: 20px; }
      .box { flex: 1; border: 1px solid #CBD5E1; border-radius: 8px; padding: 12px; }
      .box-title { font-size: 12px; color: #64748B; }
      .box-val { font-size: 18px; font-weight: bold; margin-top: 4px; }
      table { width: 100%; border-collapse: collapse; margin-top: 12px; margin-bottom: 24px; font-size: 12px; }
      th, td { border: 1px solid #CBD5E1; padding: 8px; text-align: left; }
      th { background-color: #EFF6FF; color: #1E3A8A; }
    </style>
  </head>
  <body>
    <h1>BÁO CÁO TÀI CHÍNH CÁ NHÂN THÁNG ${month}/${year}</h1>
    <div class="sub">
      Chủ tài khoản: <strong>${user?.full_name || ''}</strong> (${user?.email || ''}) |
      Ngày xuất báo cáo: ${formatDate(new Date().toISOString(), true)}
    </div>

    <div class="grid">
      <div class="box">
        <div class="box-title">Tổng thu nhập</div>
        <div class="box-val" style="color:#2E7D32;">+${Number(summary.total_income || 0).toLocaleString('vi-VN')} ${summary.primary_currency_symbol || '₫'}</div>
      </div>
      <div class="box">
        <div class="box-title">Tổng chi tiêu</div>
        <div class="box-val" style="color:#C62828;">-${Number(summary.total_expense || 0).toLocaleString('vi-VN')} ${summary.primary_currency_symbol || '₫'}</div>
      </div>
      <div class="box">
        <div class="box-title">Chênh lệch Thu - Chi</div>
        <div class="box-val">${Number(summary.net_cashflow || 0).toLocaleString('vi-VN')} ${summary.primary_currency_symbol || '₫'}</div>
      </div>
      <div class="box">
        <div class="box-title">Tổng tài sản ròng</div>
        <div class="box-val" style="color:#1565C0;">${Number(summary.total_net_worth || 0).toLocaleString('vi-VN')} ${summary.primary_currency_symbol || '₫'}</div>
      </div>
    </div>

    <h3>1. Thống kê chi tiêu theo danh mục</h3>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Danh mục</th>
          <th style="text-align:center;">Số giao dịch</th>
          <th style="text-align:right;">Tổng tiền</th>
          <th style="text-align:right;">Tỷ trọng</th>
        </tr>
      </thead>
      <tbody>
        ${categoryRowsHtml || '<tr><td colspan="5" style="text-align:center;">Không có dữ liệu chi tiêu trong tháng</td></tr>'}
      </tbody>
    </table>

    <h3>2. Chi tiết giao dịch trong tháng ${month}/${year}</h3>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Ngày giờ</th>
          <th>Nội dung</th>
          <th>Ví</th>
          <th>Loại</th>
          <th style="text-align:right;">Số tiền</th>
        </tr>
      </thead>
      <tbody>
        ${txRowsHtml || '<tr><td colspan="6" style="text-align:center;">Không có giao dịch phát sinh</td></tr>'}
      </tbody>
    </table>
  </body>
  </html>`;

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const printWin = window.open('', '_blank', 'width=960,height=760');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(html);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => {
        printWin.print();
      }, 300);
      return 'web-print-window';
    }
    // Fallback tải file HTML báo cáo nếu trình duyệt chặn popup
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bao_Cao_Chi_Tieu_T${month}_${year}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return 'web-download';
  }

  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Bao_Cao_Chi_Tieu_T${month}_${year}.pdf`,
    });
  }
  return uri;
}
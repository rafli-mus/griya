// Algoritma stok menipis & kedaluwarsa: obat dengan stok layak pakai < minimum; batch yang kedaluwarsa dalam N hari.
const { qa, today } = require('../../Models/Database');
exports.low = () => qa("SELECT name n,stock,min_stock FROM (SELECT d.name,d.min_stock,COALESCE((SELECT SUM(qty) FROM batches b WHERE b.drug=d.id AND b.expiry>=?),0) stock FROM drugs d) WHERE stock<min_stock", today());
exports.expiring = (days = 90) => qa('SELECT d.name n,b.batch_no,b.expiry,b.qty FROM batches b JOIN drugs d ON d.id=b.drug WHERE b.qty>0 AND b.expiry<=? ORDER BY b.expiry', today(days));

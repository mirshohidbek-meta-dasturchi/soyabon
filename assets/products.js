/* RAINORA katalogi: frontend va backend (narxni tekshirish) uchun yagona manba.
   Format: id|nom|bo'lim|tur|rang|narx|ombor|chegirma%|belgilar(n=yangi,b=xit)|o'lcham */
(function () {
  var raw = [
    "1|Midnight Star|women|folding|navy|129000|14|0|b|96 sm",
    "2|Strawberry Kids|kids|dome|pink|89000|20|10|n|80 sm",
    "3|Sunny Doodle|kids|cane|yellow|99000|12|0||85 sm",
    "4|Silver Sky|women|cane|blue|159000|9|0|n|105 sm",
    "5|Sakura Wagasa|women|cane|red|249000|5|15||100 sm",
    "6|Cat Garden|kids|cane|blue|105000|11|0|b|88 sm",
    "7|Violet Breeze|women|cane|purple|139000|8|0||100 sm",
    "8|Rose Fairy|kids|cane|pink|109000|10|20||88 sm",
    "9|Blush Mini|women|folding|pink|119000|15|0|b|94 sm",
    "10|Forest King|men|cane|green|189000|7|0||120 sm",
    "11|Emerald UV|men|folding|green|149000|13|0|n|100 sm",
    "12|Lemon Sketch|kids|cane|yellow|99000|6|10||85 sm",
    "13|Navy Check|men|folding|navy|135000|16|0|b|98 sm",
    "14|Sand Classic|women|cane|beige|169000|8|0||110 sm",
    "15|Lime Twist|women|folding|green|145000|9|15|n|100 sm",
    "16|Panda Transparent|kids|dome|transparent|95000|18|0|b|80 sm",
    "17|Leopard Bubble|kids|dome|pink|99000|12|0|n|82 sm",
    "18|Starlight Reverse|men|cane|navy|219000|6|0|n|110 sm",
    "19|Gentleman Wood|men|cane|black|239000|7|0|b|115 sm",
    "20|Clover Dome|women|dome|transparent|115000|10|0|n|86 sm",
    "21|Classic Black|men|cane|black|155000|20|0|b|105 sm",
    "22|WindPro Duo|men|folding|black|199000|11|10||120 sm",
    "23|Golf XL|men|cane|black|229000|6|0||135 sm",
    "24|Kitty Pink|kids|cane|pink|99000|14|0||86 sm",
    "25|Slate Compact|men|folding|grey|125000|17|0||96 sm",
    "26|Garden Sun|garden|garden|blue|890000|3|0|n|200 sm",
    "27|Terrace Pro|garden|garden|beige|1290000|2|10||300 sm",
    "28|Pocket Graphite|men|folding|black|115000|22|0||94 sm",
    "29|Sunflower|women|folding|yellow|119000|12|0|b|98 sm",
    "30|Night Fold|men|folding|black|129000|15|0||100 sm",
    "31|Emerald Fold|men|folding|green|139000|9|0||100 sm",
    "32|Lilac Elegant|women|cane|purple|179000|7|0|n|105 sm",
    "33|Tropic Art|women|cane|multi|199000|6|15|b|100 sm",
    "34|Paris Rouge|women|cane|red|185000|8|0|b|100 sm",
    "35|Shadow UV|men|folding|black|139000|19|20||98 sm",
    "36|Blue Tartan|women|folding|navy|135000|10|0||98 sm",
    "37|Autumn Leaves|women|dome|transparent|119000|9|0|n|86 sm",
    "38|Burgundy Grace|women|folding|red|149000|11|10||100 sm",
    "39|Elegant Black|men|cane|black|199000|10|0|b|110 sm"
  ];
  var list = raw.map(function (r) {
    var p = r.split("|"), base = +p[5], off = +p[7];
    return { id: +p[0], name: "Rainora " + p[1], cat: p[2], type: p[3], color: p[4],
      oldPrice: off ? base : 0, price: off ? Math.round(base * (100 - off) / 100 / 1000) * 1000 : base,
      stock: +p[6], sale: off, isNew: p[8].indexOf("n") > -1, best: p[8].indexOf("b") > -1,
      pop: (+p[0] * 37) % 100 + (p[8].indexOf("b") > -1 ? 100 : 0), size: p[9], img: "images/u" + p[0] + ".jpg" };
  });
  if (typeof module !== "undefined" && module.exports) module.exports = list;
  else window.PRODUCTS = list;
})();

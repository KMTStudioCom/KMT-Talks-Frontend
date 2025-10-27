"use client";
import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";
import type { TextProps } from "@react-pdf/renderer";
import { CourseContent } from "@/hooks/useAPI";

type DriveVideoItem = {
  file_id: string;
  file_name: string;
  video_order: number;
  video_title: string;
  duration_second: number;
  video_thumbnail: string;
  video_description: string;
};

interface ContractPDFProps {
  contributorName: string;
  contributorEmail: string;
  contributorId: string;
  contributorAddress: string;
  contributorPhone: string;
  courseContents?: CourseContent[];
  validVideoList?: DriveVideoItem[];
  contractDate: string;
  authorizationFee: string;
  paymentDays: number;
  deliveryDays: number;
}
Font.registerHyphenationCallback((word) =>
  word.length === 1 ? [word] : Array.from(word).map((char) => char),
);
// 註冊中文字體 - 使用 Noto Serif TC 襯線字體，更適合正式文件
Font.register({
  family: "NotoSerifTC",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/notoseriftc/v33/XLYzIZb5bJNDGYxLBibeHZ0BnHwmuanx8cUaGX_aMOpD.ttf",
      fontWeight: 200,
    },
    {
      src: "https://fonts.gstatic.com/s/notoseriftc/v33/XLYzIZb5bJNDGYxLBibeHZ0BnHwmuanx8cUaGX8EMOpD.ttf",
      fontWeight: 300,
    },
    {
      src: "https://fonts.gstatic.com/s/notoseriftc/v33/XLYzIZb5bJNDGYxLBibeHZ0BnHwmuanx8cUaGX9aMOpD.ttf",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/notoseriftc/v33/XLYzIZb5bJNDGYxLBibeHZ0BnHwmuanx8cUaGX9oMOpD.ttf",
      fontWeight: 500,
    },
    {
      src: "https://fonts.gstatic.com/s/notoseriftc/v33/XLYzIZb5bJNDGYxLBibeHZ0BnHwmuanx8cUaGX-EN-pD.ttf",
      fontWeight: 600,
    },
    {
      src: "https://fonts.gstatic.com/s/notoseriftc/v33/XLYzIZb5bJNDGYxLBibeHZ0BnHwmuanx8cUaGX-9N-pD.ttf",
      fontWeight: 700,
    },
    {
      src: "https://fonts.gstatic.com/s/notoseriftc/v33/XLYzIZb5bJNDGYxLBibeHZ0BnHwmuanx8cUaGX_aN-pD.ttf",
      fontWeight: 800,
    },
    {
      src: "https://fonts.gstatic.com/s/notoseriftc/v33/XLYzIZb5bJNDGYxLBibeHZ0BnHwmuanx8cUaGX_zN-pD.ttf",
      fontWeight: 900,
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    padding: 50, // 增加 padding 從 30 到 50
    fontSize: 12,
    lineHeight: 1.5,
    fontFamily: "NotoSerifTC",
  },
  title: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 30,
    fontWeight: "bold",
    lineHeight: 1.2,
  },
  section: {
    marginBottom: 20, // 增加段落間距
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 8,
    lineHeight: 1.4,
  },
  paragraph: {
    marginBottom: 10,
  },
  table: {
    width: "100%",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
    marginBottom: 15,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
  },
  tableHeader: {
    backgroundColor: "#f0f0f0",
  },
  tableCol: {
    borderRightWidth: 1,
    borderRightColor: "#000",
    padding: 5,
    flex: 1,
  },
  tableColLast: {
    padding: 5,
    flex: 1,
  },
  tableCellHeader: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
  },
  tableCell: {
    fontSize: 9,
    textAlign: "center",
  },
  signatureSection: {
    marginTop: 40,
  },
  signatureBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    minHeight: 120,
    marginBottom: 30,
  },
  listItem: {
    marginBottom: 8,
    paddingLeft: 0,
  },
  subListItem: {
    marginBottom: 6,
    paddingLeft: 20,
  },
  // Receipt styles
  receiptTitle: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 16,
    fontWeight: "bold",
  },
  receiptTable: {
    width: "100%",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
    marginBottom: 10,
  },
  receiptRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
  },
  receiptCell: {
    borderRightWidth: 1,
    borderRightColor: "#000",
    padding: 6,
    justifyContent: "center",
  },
  receiptCellLast: {
    padding: 6,
    justifyContent: "center",
  },
  receiptSmallCell: {
    width: 56,
    borderRightWidth: 1,
    borderRightColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
  },
  receiptLabel: {
    width: 110,
  },
  receiptTextLeft: { textAlign: "left" },
  receiptTextCenter: { textAlign: "center" },
  receiptNote: {
    fontSize: 10,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 10,
  },
  receiptImageRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
    marginBottom: 12,
  },
  receiptImageCol: {
    flex: 1,
  },
  receiptImageBox: {
    borderWidth: 1,
    borderColor: "#000",
    height: 240,
    marginTop: 6,
  },
  receiptBullet: {
    fontSize: 10,
    marginTop: 8,
    lineHeight: 1.6,
  },
  receiptImage: {
    width: "100%",
    height: "auto",
    maxHeight: 700,
    objectFit: "contain",
    marginTop: 20,
  },
});
function noHyphen(text: string) {
  return ["", text, ""];
}

type TextWrapProps = TextProps & {
  children: React.ReactNode;
};

function TextWrap(props: TextWrapProps) {
  const { children, style, ...rest } = props;

  // 將 children 轉換為字符串
  const childrenStr = React.Children.toArray(children).join("");

  return (
    <Text {...rest} hyphenationCallback={noHyphen} style={style}>
      {childrenStr.split("").map((text: string, index: number) => (
        <Text key={index} hyphenationCallback={noHyphen}>
          {text}
        </Text>
      ))}
    </Text>
  );
}

// 轉換為民國年格式的函數
function formatToROCDate(dateString: string): string {
  let date: Date;

  // 嘗試多種日期格式解析
  if (dateString.includes("/")) {
    // 處理 YYYY/MM/DD 或 MM/DD/YYYY 格式
    date = new Date(dateString);
  } else if (dateString.includes("-")) {
    // 處理 YYYY-MM-DD 格式
    date = new Date(dateString);
  } else {
    // 嘗試直接解析
    date = new Date(dateString);
  }

  // 檢查日期是否有效
  if (isNaN(date.getTime())) {
    // 如果解析失敗，嘗試從今天的日期生成
    date = new Date();
  }

  const rocYear = date.getFullYear() - 1911;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `中華民國 ${rocYear}年${month}月${day}日`;
}

const ContractPDF: React.FC<ContractPDFProps> = ({
  contributorEmail,
  courseContents,
  validVideoList,
  contractDate,
  authorizationFee,
  paymentDays,
  deliveryDays,
}) => {
  // 優先使用 validVideoList，如果沒有則使用 courseContents
  const displayData = validVideoList || courseContents || [];
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* 標題 */}
        <TextWrap style={styles.title}>視聽著作非專屬授權契約書</TextWrap>

        {/* 立契約書人 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>立契約書人</TextWrap>
          <TextWrap style={styles.paragraph}>
            甲方（授權人）：＿＿＿＿＿＿＿＿（簽名／蓋章）
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            身分證字號／統一編號：＿＿＿＿＿＿＿＿
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            戶籍／登記地址：＿＿＿＿＿＿＿＿
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            聯絡電話／電子郵件：＿＿＿＿＿＿＿＿ / {contributorEmail}
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            乙方（被授權人）：KMT Studio
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            身分證字號／統一編號：01032780
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            戶籍／登記地址：臺北市中山區埤頭里八德路2段232號1樓
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            聯絡電話／電子郵件：talks@kmt.studio
          </TextWrap>
        </View>

        <View style={styles.section}>
          <TextWrap style={styles.paragraph}>
            甲方為附件一所列視聽著作（以下稱「本著作」）之合法著作財產權人，爰就本著作授與乙方非專屬授權之利用權利，雙方同意訂立本契約如下，以資共同遵守：
          </TextWrap>
        </View>

        {/* 第一條 定義 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>第一條　定義</TextWrap>
          <TextWrap style={styles.listItem}>
            一、「本著作」：指甲方於附件一所列之全部視聽著作及其可受著作權法保護之元素（如影像、聲音、配樂、字幕、腳本等）。
          </TextWrap>
          <TextWrap style={styles.listItem}>
            二、「平台」：指乙方自有或合法經營之網站、行動應用程式（App）、OTT／VOD
            系統、社群帳號或其他合法提供內容予終端使用者之服務。
          </TextWrap>
          <TextWrap style={styles.listItem}>
            三、「必要第三人」：指為使乙方得於平台上提供、傳輸、儲存、行銷或管理本著作，而受乙方委託或合作之主機、雲端、CDN、行銷代理、資料分析、金流或其他技術／營運服務提供者。
          </TextWrap>
        </View>

        {/* 第二條 授權標的 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>第二條　授權標的</TextWrap>
          <TextWrap style={styles.listItem}>
            一、授權標的為附件一所載之全部本著作。附件一為本契約不可分割之一部分。
          </TextWrap>
          <TextWrap style={styles.listItem}>
            二、如日後甲方同意新增授權著作，得以書面（含電子郵件）補充於附件一，亦視為本契約之一部分。
          </TextWrap>
        </View>

        {/* 第三條 授權性質及範圍 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>
            第三條　授權性質及範圍
          </TextWrap>
          <TextWrap style={styles.listItem}>
            一、授權類型：本契約為「非專屬授權」，甲方仍得自行利用或再授權第三人利用本著作。
          </TextWrap>
          <TextWrap style={styles.listItem}>
            二、授權權利內容：乙方於授權期間、授權地區內，得不限次數、不限方式利用本著作之全部或一部，包括但不限於：重製、公開播送、公開上映、公開演出、公開傳輸（含隨選視訊
            VOD、串流）、公開展示、散布、出租、改作、編輯、剪輯、翻譯、改製衍生著作及為平台營運所需之一切利用行為。
          </TextWrap>
          <TextWrap style={styles.listItem}>
            三、利用目的：乙方得就本著作於其平台上提供觀賞、體驗、行銷推廣及其他與平台營運相關之合法目的。
          </TextWrap>
          <TextWrap style={styles.listItem}>四、授權地區：全球。</TextWrap>
          <TextWrap style={styles.listItem}>
            五、授權期間：自本契約雙方簽署日起至本著作著作財產權存續期間屆滿之日止。
          </TextWrap>
          <TextWrap style={styles.listItem}>六、再授權：</TextWrap>
          <TextWrap style={styles.subListItem}>
            （一）非專屬授權原則下，乙方若需再授權第三人，應取得甲方事前書面同意；惟對「必要第三人」為達成本契約利用目的之再授權，甲方於此預先同意，乙方毋須另行取得同意。
          </TextWrap>
          <TextWrap style={styles.subListItem}>
            （二）前述必要第三人之行為，視同乙方之行為，乙方應對之負責。
          </TextWrap>
        </View>
        {/* 第四條 著作人格權之處理 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>
            第四條　著作人格權之處理
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            一、甲方承諾，在不違反《著作權法》有關人格權不得讓與或拋棄之規定下，同意乙方及其必要第三人得：
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            （一）依實務需要選擇是否標示甲方姓名（含本名、別名或不具名）；
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            （二）於合理範圍內為剪輯、壓縮、轉檔、加減字幕或其他技術性、形式性之必要修改。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            二、乙方如有超出前項合理範圍之重大變更（足以影響著作之精神或完整性者），應事前徵詢甲方意見。
          </TextWrap>
        </View>

        {/* 第五條 授權費用與付款 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>
            第五條　授權費用與付款
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            一、雙方同意本契約授權費用新台幣{authorizationFee}元整（含稅）。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            二、乙方應於本契約簽署後{paymentDays}
            個工作日內，依甲方指定方式付款。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            三、除本條約定之費用外，乙方無須再支付任何其他對價予甲方。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            四、如雙方同意無償授權，乙方無須支付任何費用予甲方。
          </TextWrap>
        </View>

        {/* 第六條 交付與技術配合 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>
            第六條　交付與技術配合
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            一、甲方應於簽約後{deliveryDays}
            日內，提供本著作之最終檔案（含必要之字幕稿、腳本、素材或
            Metadata）予乙方。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            二、甲方保證所交付檔案無惡意程式且符合乙方合理之技術規格；如需補件或更正，甲方應善盡協助義務。
          </TextWrap>
        </View>

        {/* 第七條 聲明與保證 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>第七條　聲明與保證</TextWrap>
          <TextWrap style={styles.paragraph}>一、甲方聲明並保證：</TextWrap>
          <TextWrap style={styles.paragraph}>
            （一）其為本著作著作財產權之合法權利人，並有權簽署本契約；
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            （二）本著作內容未侵害任何第三人之著作權、肖像權、隱私權、商標權或其他權益；若使用第三方素材，已合法取得授權並得授權乙方本契約範圍之利用；
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            （三）本著作不存在任何權利負擔或限制，或已告知乙方並獲乙方書面同意。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            二、若因本著作或甲方保證事項不實而致乙方或其必要第三人遭受任何主張、訴訟或損害，甲方應負全部責任，並賠償乙方因此所生之損害（含但不限於律師費、訴訟費、和解金、商譽損失）。
          </TextWrap>
        </View>

        {/* 第八條 乙方義務 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>第八條　乙方義務</TextWrap>
          <TextWrap style={styles.paragraph}>
            乙方應依本契約範圍合理利用本著作，並尊重甲方於法律上不得拋棄之人格權內容；若甲方以書面通知乙方涉嫌侵權或重大不當利用情形，乙方應於合理期間內調查並採取適當措施（如下架、暫停播放）。
          </TextWrap>
        </View>

        {/* 第九條 終止與違約責任 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>
            第九條　終止與違約責任
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            一、任一方違反本契約約定，經他方以書面（含電子郵件）定相當期限催告仍未改正者，他方得終止本契約並請求因此所生之損害賠償。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            二、契約終止或解除後，乙方得於合理期間內（例如三十日）為下架或處理本著作之必要技術行為；已付費用不予退還。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            三、終止不影響終止前雙方既存之權利義務。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            四、在受適用法律之約束下，甲乙雙方同意因本契約所生之損害賠償責任以本報價單金額為上限。
          </TextWrap>
        </View>

        {/* 第十條 準據法與管轄 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>第十條　準據法與管轄</TextWrap>
          <TextWrap style={styles.paragraph}>
            本契約之解釋、效力及未盡事宜，悉以中華民國法律為準據法。雙方因本契約爭議，合意以臺灣臺北地方法院為第一審管轄法院。
          </TextWrap>
        </View>

        {/* 第十一條 保密條款 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>第十一條　保密條款</TextWrap>
          <TextWrap style={styles.paragraph}>
            一、任一方非事先經對方書面（含email）同意，不得以任何方式提供或洩露本報價單內容或因本報價單取得、接觸或知悉對方認為具有機密性之資料或資訊（下稱機密資訊）予第三人。然如有以下情況發生，則保密義務即為解除：(1)
            已自第三人正當取得該機密資訊(2) 該機密資訊已正當為公眾所知悉；或(3)
            依法律規定要求而揭露。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            二、本條保密義務於本報價單屆期、解除或終止後仍為有效。
          </TextWrap>
        </View>

        {/* 第十二條 其他 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>第十二條　其他</TextWrap>
          <TextWrap style={styles.paragraph}>
            一、本契約取代雙方先前所有口頭或書面之協議。任何修改、增訂或附件，均須經雙方書面同意始生效力。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            二、本契約以中、英文訂立者，如有歧異，以中文版本為準。
          </TextWrap>
          <TextWrap style={styles.paragraph}>
            三、本契約共一式貳份，甲乙雙方各執壹份為憑。
          </TextWrap>
        </View>
      </Page>

      <Page size="A4" style={styles.page}>
        {/* 簽名區 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>立契約書人：</TextWrap>
          <View style={styles.signatureSection}>
            <View style={styles.signatureBox}>
              <TextWrap style={styles.paragraph}>
                甲方：＿＿＿＿＿＿＿＿（簽名／蓋章）
              </TextWrap>
              <TextWrap style={styles.paragraph}>
                身分證字號／統一編號：＿＿＿＿＿＿＿＿
              </TextWrap>
              <TextWrap style={styles.paragraph}>
                地址：＿＿＿＿＿＿＿＿
              </TextWrap>
              <TextWrap style={styles.paragraph}>
                日期：{formatToROCDate(contractDate)}
              </TextWrap>
            </View>
            <View style={styles.signatureBox}>
              <TextWrap style={styles.paragraph}>
                乙方：＿＿＿＿＿＿＿＿（簽名／蓋章）
              </TextWrap>
              <TextWrap style={styles.paragraph}>
                身分證字號／統一編號：01032780
              </TextWrap>
              <TextWrap style={styles.paragraph}>
                地址：臺北市中山區埤頭里八德路2段232號1樓
              </TextWrap>
              <TextWrap style={styles.paragraph}>
                日期：{formatToROCDate(contractDate)}
              </TextWrap>
            </View>
          </View>
        </View>
      </Page>

      <Page size="A4" style={styles.page}>
        {/* 附件一 授權著作清單 */}
        <View style={styles.section}>
          <TextWrap style={styles.sectionTitle}>附件一　授權著作清單</TextWrap>

          <View style={styles.table}>
            {/* 表格標題行 */}
            <View style={[styles.tableRow, styles.tableHeader]}>
              <View style={styles.tableCol}>
                <TextWrap style={styles.tableCellHeader}>項次</TextWrap>
              </View>
              <View style={styles.tableCol}>
                <TextWrap style={styles.tableCellHeader}>影片名稱</TextWrap>
              </View>
              <View style={styles.tableCol}>
                <TextWrap style={styles.tableCellHeader}>檔案名稱</TextWrap>
              </View>
              <View style={styles.tableCol}>
                <TextWrap style={styles.tableCellHeader}>影片長度</TextWrap>
              </View>
              <View style={styles.tableColLast}>
                <TextWrap style={styles.tableCellHeader}>提供日期</TextWrap>
              </View>
            </View>

            {/* 課程內容行 */}
            {displayData.map((item, index) => {
              // 判斷是 validVideoList 還是 courseContents
              const isValidVideoList = "video_order" in item;

              return (
                <View
                  key={isValidVideoList ? item.file_id : item.id}
                  style={styles.tableRow}
                >
                  <View style={styles.tableCol}>
                    <TextWrap style={styles.tableCell}>
                      {isValidVideoList
                        ? item.video_order
                        : item.order || index + 1}
                    </TextWrap>
                  </View>
                  <View style={styles.tableCol}>
                    <TextWrap style={styles.tableCell}>
                      {isValidVideoList
                        ? item.video_title || "未提供"
                        : item.title || "未提供"}
                    </TextWrap>
                  </View>
                  <View style={styles.tableCol}>
                    <TextWrap style={styles.tableCell}>
                      {isValidVideoList
                        ? item.file_name || "未提供"
                        : item.title || "未提供"}
                    </TextWrap>
                  </View>
                  <View style={styles.tableCol}>
                    <TextWrap style={styles.tableCell}>
                      {isValidVideoList
                        ? item.duration_second
                          ? `${Math.floor(item.duration_second / 60)}:${(item.duration_second % 60).toString().padStart(2, "0")}`
                          : "未提供"
                        : item.max_duration_seconds
                          ? `${Math.floor(item.max_duration_seconds / 60)}:${(item.max_duration_seconds % 60).toString().padStart(2, "0")}`
                          : "未提供"}
                    </TextWrap>
                  </View>
                  <View style={styles.tableColLast}>
                    <TextWrap style={styles.tableCell}>
                      {isValidVideoList
                        ? formatToROCDate(new Date().toISOString())
                        : item.created_at
                          ? formatToROCDate(item.created_at)
                          : "未提供"}
                    </TextWrap>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </Page>

      {/* 個人領據 */}
      <Page size="A4" style={{ ...styles.page, padding: 0 }}>
        <View style={styles.section}>
          <Image src="/images/國民黨個人領據.jpg" style={styles.receiptImage} />
        </View>
      </Page>
    </Document>
  );
};

export default ContractPDF;

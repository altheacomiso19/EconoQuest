/* ECONOQUEST – DATA NG MGA TANONG AT CARD
   Para mag-edit: palitan ang text sa loob ng mga panipi. a = index ng tamang sagot (0=A, 1=B, 2=C, 3=D).
   Sa Situation cards: a:0 = GDP, a:1 = GNP. */
const MC = (n, q, o, a) => ({ n, q, o, a: 'ABCD'.indexOf(a) });
const SIT = (n, q, a) => ({ n, q, o: ['GDP', 'GNP'], a: a === 'GDP' ? 0 : 1 });

const BANK = {
  pink: { title: 'Pink GDP', pts: 50, letters: true, items: [
    MC(1, 'Ano ang ibig sabihin ng salitang "Domestic" sa Gross Domestic Product o GDP?', ['Kita ng mga OFW sa labas ng bansa', 'Mga produkto at serbisyong ginawa sa loob ng teritoryo ng bansa', 'Mga produktong inaangkat mula sa ibang bansa', 'Tulong-pinansiyal ng pamahalaan'], 'B'),
    MC(2, 'Alin sa mga sumusunod ang tumutukoy sa kabuuang halaga ng mga produkto at serbisyo na nagawa sa loob ng Pilipinas sa isang takdang panahon?', ['Gross National Income', 'Gross Domestic Product', 'Net Factor Income', 'Growth Rate'], 'B'),
    MC(3, 'Kapag ang iyong pamilya ay bumili ng pagkain, bagong damit, at nagbayad ng kuryente, sa aling kategorya ng gastusin sa GDP ito nabibilang?', ['Gastusin ng Pamahalaan', 'Gastusing Personal ng mga mamamayan', 'Gastusin ng mga Namumuhunan', 'Gastusin ng Panlabas na Sektor'], 'B'),
    MC(4, 'Ang isang lokal na ari-arian o negosyo ay bumili ng mga bagong computer at hilaw na materyales para sa kanilang opisina. Aling gastusin ito sa GDP?', ['Gastusing Personal', 'Gastusin ng mga Namumuhunan o Negosyo', 'Gastusin ng Pamahalaan', 'Gastusin ng Panlabas na Sektor'], 'B'),
    MC(5, 'Alin sa mga sumusunod ang HINDI isinasama sa pagkuwenta ng Gross Domestic Product (GDP) ng Pilipinas?', ['Kita ng isang dayuhang kumpanya na nasa Maynila', 'Sahod ng mga Pilipinong nagtatrabaho sa loob ng bansa', 'Kita ng mga Overseas Filipino Workers (OFW) sa ibang bansa', 'Gastos ng gobyerno sa pagpapatayo ng mga kalsada'], 'C'),
    MC(6, 'Ano naman ang tawag kapag ang Pilipinas ang nagbenta o nagluwas ng mga lokal na produkto (gaya ng saging at mangga) patungo sa ibang bansa?', ['Import', 'Export', 'Subsidiya', 'Depresasyon'], 'B'),
    MC(7, 'Ano ang tawag sa pagbili o pagpapasok ng ating bansa ng mga produkto o serbisyo sa galing sa dayuhang bansa (gaya ng imported na sapatos o gadgets)?', ['Export', 'Import', 'Input', 'Output'], 'B'),
    MC(8, 'Sa Expenditure Approach ng GDP, anong titik sa formula na (C + I + G + (X - M)) ang kumakatawan sa Gastusin ng Pamahalaan o Gobyerno?', ['C', 'I', 'G', 'X'], 'C'),
    MC(9, 'Alin sa mga sumusunod na sitwasyon ang direktang makatutulong upang mapataas ang GDP ng Pilipinas?', ['Pagdami ng mga negosyong nagsasara sa bansa', 'Masiglang pagbili at pagkonsumo ng mga lokal na produkto sa pamilihan', 'Pagtaas ng bilang ng mga walang trabaho', 'Pagbaba ng kabuuang produksyon ng mga pabrika'], 'B'),
    MC(10, 'Ayon sa Department of Trade and Industry (DTI), dumami ang nagtayo ng online business sa bansa. Ang kita ng mga negosyong ito na nag-ooperate sa Pilipinas ay kasama sa pagsukat ng ano?', ['GDP ng Pilipinas', 'GDP ng ibang bansa', 'Net Factor Income from Abroad', 'Wala sa mga nabanggit'], 'A'),
    MC(11, 'Bakit mahalagang sukatin ang GDP o kabuuang produksyon sa loob ng bansa taon-taon?', ['Upang malaman kung sino ang pinakamayamang politiko', 'Upang malaman kung may pag-unlad o pagbaba sa kabuuang ekonomiya ng bansa', 'Upang makaiwas sa pagbabayad ng buwis ang mamamayan', 'Upang malaman kung ilang turista ang bumisita sa bansa'], 'B'),
    MC(12, 'Kapag ang gobyerno ay naglaan ng pondo para sa sahod ng mga pampublikong guro at pagpapatayo ng mga pampublikong ospital sa bansa, saang bahagi ito ng GDP?', ['Gastusing Personal (C)', 'Gastusin ng Pamahalaan (G)', 'Gastusin ng mga Namumuhunan (I)', 'Net Export (X-M)'], 'B')
  ] },
  purple: { title: 'Purple GDP', pts: 50, letters: true, items: [
    MC(1, 'Alin sa mga sumusunod ang tumutukoy sa kabuuang halaga ng mga produkto at serbisyo na nagawa ng mga mamamayan ng isang bansa, nasaan man silang bahagi ng mundo?', ['Gross International Income', 'Gross National Income (GNI) o GNP', 'Net Factor Income from Abroad', 'Statistical Discrepancy'], 'B'),
    MC(2, 'Ano ang tawag sa datos na nagpapakita ng bahagdan kung gaano kabilis ang pagtaas o pagbaba ng GDP o GNP ng bansa kumpara sa nakaraang taon?', ['Statistical Discrepancy', 'Growth Rate', 'Capital Formation', 'Net Operating Surplus'], 'B'),
    MC(3, 'Alin sa mga sumusunod ang HINDI ginagamit na paraan o approach sa pagsukat ng pambansang kita (GNI/GNP)?', ['Expenditure Approach', 'Economic Freedom Approach', 'Industrial Origin Approach', 'Income Approach'], 'B'),
    MC(4, 'Sa Income Approach, ano ang tumutukoy sa mga kabuuang tinubo ng mga pribadong korporasyon o mga negosyong pinatatakbo ng pamahalaan?', ['Sahod ng mga manggagawa', 'Di-tuwirang buwis', 'Depresasyon', 'Net Operating Surplus'], 'D'),
    MC(5, 'Ano ang tawag sa pagbaba ng halaga ng mga makinarya o yamang pisikal bunga ng pagkaluma at tuloy-tuloy na paggamit nito sa paglipas ng panahon?', ['Sahod ng mga Manggagawa', 'Net Operating Surplus', 'Depresasyon', 'Di-tuwirang Buwis'], 'C'),
    MC(6, 'Sa pagkuwenta ng GNI/GNP gamit ang Income Approach, alin sa mga sumusunod ang HINDI kabilang sa mga isinasamang salik?', ['Net Factor Income from Abroad', 'Net Operating Surplus', 'Subsidiya', 'Gastusing Personal ng mga mamamayan'], 'D'),
    MC(7, 'Alin sa mga sumusunod ang HINDI kabilang sa pagsukat ng pambansang kita kung gagamitin ang Expenditure Approach?', ['Gastusing Personal', 'Statistical Discrepancy', 'Sahod ng mga Manggagawa', 'Net Factor Income from Abroad'], 'C'),
    MC(8, 'Ano ang ibig sabihin ng NFIFA o Net Factor Income from Abroad na idinadagdag sa GDP upang makuha ang kabuuang halaga ng GNP/GNI?', ['Kabuuang buwis na kinokolekta sa ibang bansa', 'Kabuuang kita ng mga dayuhan sa loob ng bansa', 'Pagkakaiba ng kita ng mga mamamayan ng bansa sa ibayong dagat at ng kita ng mga dayuhan sa loob ng bansa', 'Halaga ng mga imported na kagamitan'], 'C'),
    MC(9, 'Kung si Giro ay isang Pilipinong nagtatrabaho bilang kusinero sa isang cruise ship sa Europa, ang kanyang kinikitang sahod ay kabilang sa pagkuwenta ng alin sa Pilipinas?', ['GDP lang', 'GNP / GNI', 'Nominal GDP', 'Wala sa mga nabanggit'], 'B'),
    MC(10, 'Anong uri ng GNI/GNP ang sumusukat sa kabuuang produksyon ng mga mamamayan gamit ang basehang presyo o "constant prices" upang maalis ang epekto ng pagtaas ng presyo (implasyon)?', ['Nominal GNI', 'Real GNI', 'Current GNI', 'Growth Rate'], 'B'),
    MC(11, 'Ano ang tawag sa tulong-pinansiyal o salapi na ibinibigay ng pamahalaan sa mga lokal na negosyo upang mabawasan ang kanilang gastusin sa produksyon at hindi malugi?', ['Buwis', 'Subsidiya', 'Taripa', 'Depresasyon'], 'B'),
    MC(12, 'Ano ang tawag sa anumang kakulangan o kalabisan sa pagkuwenta ng pambansang kita na hindi malaman kung saang sektor nagmula kaya inilalagay bilang hiwalay na aytem upang magbalanse ang kompyutasyon?', ['Net Factor Income', 'Statistical Discrepancy', 'Net Operating Surplus', 'Real GNI'], 'B')
  ] },
  blue: { title: 'Situation', pts: 30, letters: false, items: [
    SIT(1, 'Isang kompanyang pag-aari ng mga Pilipino ang gumawa ng mga de-kuryenteng bentilador sa isang pabrika sa Laguna. Saan kabilang ang halaga ng produksiyon ito?', 'GDP'),
    SIT(2, 'Isang Pilipinong inhinyero ang nagtatrabaho sa Qatar at tumatanggap ng sahod mula sa kaniyang trabaho roon. Aling panukat ang may kaugnayan sa kita niya mula sa ibang bansa?', 'GNP'),
    SIT(3, 'Isang kompanyang Hapones ang nagbukas ng planta ng sasakyan sa Batangas. Saang panukat kabilang ang produksiyong naganap sa planta?', 'GDP'),
    SIT(4, 'Isang Pilipinong negosyante ang tumanggap ng kita mula sa pabrikang pag-aari niya sa Indonesia. Aling panukat ang may kaugnayan sa kita mula sa pag-aari niyang produksiyon sa ibang bansa?', 'GNP'),
    SIT(5, 'Isang ospital sa Lucena City ang nagbigay ng serbisyong medikal sa mga pasyente sa loob ng isang taon. Aling panukat ang sumasaklaw sa serbisyong ginawa sa Pilipinas?', 'GDP'),
    SIT(6, 'Isang Pilipinong mamumuhunan ang tumanggap ng kita mula sa kaniyang pamumuhunan sa isang negosyo sa Singapore. Aling panukat ang may kaugnayan sa kita mula sa ibang bansa?', 'GNP'),
    SIT(7, 'Isang panaderya sa Quezon City ang gumawa ng tinapay para sa mga mamimili. Aling panukat ang sumasaklaw sa produksiyong naganap sa lugar na ito?', 'GDP'),
    SIT(8, 'Isang Pilipinong may-ari ng negosyo ang kumita mula sa kompanyang pinatatakbo niya sa Canada. Aling panukat ang isinasaalang-alang ang naaangkop na kita mula sa ibang bansa?', 'GNP'),
    SIT(9, 'Isang kompanyang Amerikano ang gumawa ng mga damit sa planta nito sa Cavite. Aling panukat ang sumasaklaw sa produksiyong naganap sa Pilipinas?', 'GDP'),
    SIT(10, 'Isang Pilipinong propesyonal ang tumanggap ng kita mula sa kaniyang trabaho sa Japan. Aling panukat ang may kaugnayan sa pambansang kita mula sa ibang bansa?', 'GNP'),
    SIT(11, 'Isang pagawaan sa Marikina ang gumawa ng mga bag na ibebenta sa lokal at pandaigdigang pamilihan. Aling panukat ang sumasaklaw sa produksiyong naganap sa Pilipinas?', 'GDP'),
    SIT(12, 'Isang Pilipinong negosyante ang kumita mula sa kaniyang kompanya sa Australia. Aling panukat ang may kaugnayan sa kita mula sa produksiyong pag-aari niya sa ibang bansa?', 'GNP')
  ] }
};

/* 6 Bonus (+15) at 4 Minus (-5) */
const CARDS = [
  { t: 'bonus', pts: 15, x: 'Dumami ang mga pabrikang nagbukas sa isang lungsod kaya maraming mamamayan ang nagkaroon ng trabaho at regular na kita.' },
  { t: 'bonus', pts: 15, x: 'Gumamit ng makabagong kagamitan ang mga lokal na negosyo kaya mas maraming produkto ang kanilang nagawa sa mas maikling panahon.' },
  { t: 'bonus', pts: 15, x: 'Dumami ang mga mamimili sa mga lokal na tindahan kaya tumaas ang kanilang benta at nagkaroon sila ng pagkakataong magdagdag ng mga empleyado.' },
  { t: 'bonus', pts: 15, x: 'May mga mamumuhunan na nagtayo ng bagong negosyo sa bansa, na nagbigay ng dagdag na trabaho at oportunidad sa mga mamamayan.' },
  { t: 'bonus', pts: 15, x: 'Nakatanggap ang mga magsasaka ng makabagong kagamitan at sapat na suporta kaya tumaas ang ani at kita mula sa kanilang mga produkto.' },
  { t: 'bonus', pts: 15, x: 'Nagtayo ang pamahalaan ng mas maayos na mga kalsada at tulay kaya mas mabilis na naihahatid ang mga produkto sa mga pamilihan at nabawasan ang gastos sa transportasyon.' },
  { t: 'minus', pts: -5, x: 'Patuloy na tumaas ang presyo ng mga pangunahing bilihin habang hindi nagbabago ang sahod ng maraming manggagawa, kaya nabawasan ang kanilang kakayahang bumili.' },
  { t: 'minus', pts: -5, x: 'Nagsara ang ilang kompanya dahil sa pagkalugi kaya maraming manggagawa ang nawalan ng trabaho at pinagkakakitaan.' },
  { t: 'minus', pts: -5, x: 'Sinira ng malakas na bagyo ang mga pananim, kabahayan, at negosyo kaya bumaba ang produksiyon at nawalan ng kita ang maraming mamamayan.' },
  { t: 'minus', pts: -5, x: 'Maraming mamumuhunan ang umatras sa pagtatayo ng mga negosyo dahil sa kawalan ng tiwala sa kalagayang pang-ekonomiya, kaya nabawasan ang mga oportunidad sa trabaho.' }
];

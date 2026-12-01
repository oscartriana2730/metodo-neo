/* Países con su indicativo telefónico: código ISO | nombre | indicativo */
window.NEO_PAISES = `
ar|Argentina|54;bo|Bolivia|591;cl|Chile|56;co|Colombia|57;cr|Costa Rica|506;cu|Cuba|53;ec|Ecuador|593;sv|El Salvador|503;
es|España|34;us|Estados Unidos|1;gt|Guatemala|502;hn|Honduras|504;mx|México|52;ni|Nicaragua|505;pa|Panamá|507;py|Paraguay|595;
pe|Perú|51;pr|Puerto Rico|1;do|República Dominicana|1;uy|Uruguay|598;ve|Venezuela|58;
af|Afganistán|93;al|Albania|355;de|Alemania|49;ad|Andorra|376;ao|Angola|244;ag|Antigua y Barbuda|1;sa|Arabia Saudita|966;
dz|Argelia|213;am|Armenia|374;aw|Aruba|297;au|Australia|61;at|Austria|43;az|Azerbaiyán|994;bs|Bahamas|1;bd|Bangladés|880;
bb|Barbados|1;bh|Baréin|973;be|Bélgica|32;bz|Belice|501;bj|Benín|229;by|Bielorrusia|375;ba|Bosnia y Herzegovina|387;
bw|Botsuana|267;br|Brasil|55;bn|Brunéi|673;bg|Bulgaria|359;bf|Burkina Faso|226;bi|Burundi|257;bt|Bután|975;cv|Cabo Verde|238;
kh|Camboya|855;cm|Camerún|237;ca|Canadá|1;qa|Catar|974;td|Chad|235;cn|China|86;cy|Chipre|357;km|Comoras|269;kp|Corea del Norte|850;
kr|Corea del Sur|82;ci|Costa de Marfil|225;hr|Croacia|385;cw|Curazao|599;dk|Dinamarca|45;dm|Dominica|1;eg|Egipto|20;
ae|Emiratos Árabes Unidos|971;er|Eritrea|291;sk|Eslovaquia|421;si|Eslovenia|386;ee|Estonia|372;et|Etiopía|251;ph|Filipinas|63;
fi|Finlandia|358;fj|Fiyi|679;fr|Francia|33;ga|Gabón|241;gm|Gambia|220;ge|Georgia|995;gh|Ghana|233;gi|Gibraltar|350;gd|Granada|1;
gr|Grecia|30;gl|Groenlandia|299;gp|Guadalupe|590;gu|Guam|1;gf|Guayana Francesa|594;gn|Guinea|224;gq|Guinea Ecuatorial|240;
gw|Guinea-Bisáu|245;gy|Guyana|592;ht|Haití|509;hk|Hong Kong|852;hu|Hungría|36;in|India|91;id|Indonesia|62;iq|Irak|964;ir|Irán|98;
ie|Irlanda|353;is|Islandia|354;ky|Islas Caimán|1;il|Israel|972;it|Italia|39;jm|Jamaica|1;jp|Japón|81;jo|Jordania|962;
kz|Kazajistán|7;ke|Kenia|254;kg|Kirguistán|996;kw|Kuwait|965;la|Laos|856;ls|Lesoto|266;lv|Letonia|371;lb|Líbano|961;lr|Liberia|231;
ly|Libia|218;li|Liechtenstein|423;lt|Lituania|370;lu|Luxemburgo|352;mo|Macao|853;mk|Macedonia del Norte|389;mg|Madagascar|261;
my|Malasia|60;mw|Malaui|265;mv|Maldivas|960;ml|Malí|223;mt|Malta|356;ma|Marruecos|212;mq|Martinica|596;mu|Mauricio|230;
mr|Mauritania|222;md|Moldavia|373;mc|Mónaco|377;mn|Mongolia|976;me|Montenegro|382;mz|Mozambique|258;mm|Myanmar|95;na|Namibia|264;
np|Nepal|977;ne|Níger|227;ng|Nigeria|234;no|Noruega|47;nz|Nueva Zelanda|64;om|Omán|968;nl|Países Bajos|31;pk|Pakistán|92;
ps|Palestina|970;pg|Papúa Nueva Guinea|675;pl|Polonia|48;pt|Portugal|351;gb|Reino Unido|44;cf|República Centroafricana|236;
cz|República Checa|420;cg|República del Congo|242;cd|República Democrática del Congo|243;re|Reunión|262;rw|Ruanda|250;
ro|Rumania|40;ru|Rusia|7;ws|Samoa|685;kn|San Cristóbal y Nieves|1;sm|San Marino|378;vc|San Vicente y las Granadinas|1;
lc|Santa Lucía|1;sn|Senegal|221;rs|Serbia|381;sl|Sierra Leona|232;sg|Singapur|65;sy|Siria|963;so|Somalia|252;lk|Sri Lanka|94;
za|Sudáfrica|27;sd|Sudán|249;se|Suecia|46;ch|Suiza|41;sr|Surinam|597;th|Tailandia|66;tw|Taiwán|886;tz|Tanzania|255;
tj|Tayikistán|992;tg|Togo|228;tt|Trinidad y Tobago|1;tn|Túnez|216;tm|Turkmenistán|993;tr|Turquía|90;ua|Ucrania|380;ug|Uganda|256;
uz|Uzbekistán|998;vn|Vietnam|84;ye|Yemen|967;dj|Yibuti|253;zm|Zambia|260;zw|Zimbabue|263
`.trim().split(";").map(s => { const [iso, nombre, codigo] = s.trim().split("|"); return { iso, nombre, codigo }; });

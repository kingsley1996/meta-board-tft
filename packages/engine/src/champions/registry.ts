import { apheliosBehavior } from "./aphelios.ts";
import { asheBehavior } from "./ashe.ts";
import { ekkoBehavior } from "./ekko.ts";
import { gnarBehavior } from "./gnar.ts";
import { ahriBehavior } from "./ahri.ts";
import { akaliTrueDamageBehavior } from "./akali-true-damage.ts";
import { akaliKdaBehavior } from "./akali-kda.ts";
import { alistarBehavior } from "./alistar.ts";
import { aluneBehavior } from "./alune.ts";
import { bardBehavior } from "./bard.ts";
import { braumBehavior } from "./braum.ts";
import { auroraBehavior } from "./aurora.ts";
import { briarBehavior } from "./briar.ts";
import { camilleBehavior } from "./camille.ts";
import { karthusBehavior } from "./karthus.ts";
import { kaynBehavior } from "./kayn.ts";
import { kobukoBehavior } from "./kobuko.ts";
import { leonaBehavior } from "./leona.ts";
import { ksanteBehavior } from "./ksante.ts";
import { lockeBehavior } from "./locke.ts";
import { luxBehavior } from "./lux.ts";
import { missFortuneBehavior } from "./miss-fortune.ts";
import { threshBehavior } from "./thresh.ts";
import { tibbersBehavior } from "./tibbers.ts";
import { drMundoBehavior } from "./dr-mundo.ts";
import { eliseBehavior } from "./elise.ts";
import { ezrealBehavior } from "./ezreal.ts";
import { galioBehavior } from "./galio.ts";
import { gragasBehavior } from "./gragas.ts";
import { jannaBehavior } from "./janna.ts";
import { jaxBehavior } from "./jax.ts";
import { jhinBehavior } from "./jhin.ts";
import { nasusBehavior } from "./nasus.ts";
import { neekoBehavior } from "./neeko.ts";
import { nidaleeBehavior } from "./nidalee.ts";
import { nunuBehavior } from "./nunu.ts";
import { yasuoBehavior } from "./yasuo.ts";
import { kennenBehavior } from "./kennen.ts";
import { kayleBehavior } from "./kayle.ts";
import { swainBehavior } from "./swain.ts";
import { evelynnBehavior } from "./evelynn.ts";
import { luluBehavior } from "./lulu.ts";
import { mordekaiserBehavior } from "./mordekaiser.ts";
import { olafBehavior } from "./olaf.ts";
import { seraphineBehavior } from "./seraphine.ts";
import { settBehavior } from "./sett.ts";
import { sonaBehavior } from "./sona.ts";
import { teemoBehavior } from "./teemo.ts";
import { ziggsBehavior } from "./ziggs.ts";
import { twistedFateBehavior } from "./twisted-fate.ts";
import { zeriBehavior } from "./zeri.ts";
import { gravesBehavior } from "./graves.ts";
import { gwenBehavior } from "./gwen.ts";
import { renataBehavior } from "./renata.ts";
import { rellBehavior } from "./rell.ts";
import { taliyahBehavior } from "./taliyah.ts";
import { kaisaBehavior } from "./kaisa.ts";
import { yuumiBehavior } from "./yuumi.ts";
import { pykeBehavior } from "./pyke.ts";
import { qiyanaBehavior } from "./qiyana.ts";
import { samiraBehavior } from "./samira.ts";
import { sennaBehavior } from "./senna.ts";
import { shyvanaBehavior } from "./shyvana.ts";
import { smeechBehavior } from "./smeech.ts";
import { syndraBehavior } from "./syndra.ts";
import { yoneBehavior } from "./yone.ts";
import { xayahBehavior } from "./xayah.ts";
import { yunaraBehavior } from "./yunara.ts";
import { zoeBehavior } from "./zoe.ts";
import { vayneBehavior } from "./vayne.ts";
import { viBehavior } from "./vi.ts";
import { varusBehavior } from "./varus.ts";
import { viegoBehavior } from "./viego.ts";
import { vladimirBehavior } from "./vladimir.ts";
import { katarinaBehavior } from "./katarina.ts";
import { lilliaBehavior } from "./lillia.ts";
import { taricBehavior } from "./taric.ts";
import { annieBehavior } from "./annie.ts";
import { illaoiBehavior } from "./illaoi.ts";
import { lucianBehavior } from "./lucian.ts";
import { renektonBehavior } from "./renekton.ts";
import { tristanaBehavior } from "./tristana.ts";
import { amumuBehavior } from "./amumu.ts";
import { dravenBehavior } from "./draven.ts";
import { malzaharBehavior } from "./malzahar.ts";
import { garenBehavior } from "./garen.ts";
import { jinxBehavior } from "./jinx.ts";
import { melBehavior } from "./mel.ts";
import { wukongBehavior } from "./wukong.ts";
import { yorickBehavior } from "./yorick.ts";
import { zacBehavior } from "./zac.ts";
import { leeSinBehavior } from "./lee-sin.ts";
import { baronNashorBehavior } from "./baron-nashor.ts";
import { rakanBehavior } from "./rakan.ts";
import type { ChampionBehavior } from "./types.ts";

const championBehaviors: Readonly<Record<string, ChampionBehavior>> = {
  DA_Aphelios19: apheliosBehavior,
  DA_19_Ahri: ahriBehavior,
  DA_AkaliKDA19: akaliKdaBehavior,
  DA_Akali_TrueDamage19: akaliTrueDamageBehavior,
  DA_Alistar19: alistarBehavior,
  DA_Alune19: aluneBehavior,
  DA_Bard19: bardBehavior,
  DA_Aurora19: auroraBehavior,
  DA_Braum19: braumBehavior,
  DA_Briar19: briarBehavior,
  DA_Camille19: camilleBehavior,
  DA_DrMundo19: drMundoBehavior,
  DA_Elise19: eliseBehavior,
  DA_Ezreal19: ezrealBehavior,
  DA_Karthus19: karthusBehavior,
  DA_Kayn19: kaynBehavior,
  DA_KSante19: ksanteBehavior,
  DA_Kobuko19: kobukoBehavior,
  DA_Leona19: leonaBehavior,
  DA_Locke19: lockeBehavior,
  DA_Lux19: luxBehavior,
  DA_MissFortune19: missFortuneBehavior,
  DA_Thresh19: threshBehavior,
  DA_Tibbers19: tibbersBehavior,
  DA_Ashe19: asheBehavior,
  DA_Ekko19: ekkoBehavior,
  DA_Gnar19: gnarBehavior,
  DA_Galio19: galioBehavior,
  DA_Gragas19: gragasBehavior,
  DA_Graves19: gravesBehavior,
  DA_Gwen19: gwenBehavior,
  DA_Janna19: jannaBehavior,
  DA_Jax19: jaxBehavior,
  DA_Nasus19: nasusBehavior,
  DA_Neeko19: neekoBehavior,
  DA_Nidalee19: nidaleeBehavior,
  DA_Nunu19: nunuBehavior,
  DA_Yasuo19: yasuoBehavior,
  DA_Xayah19: xayahBehavior,
  DA_Zoe19: zoeBehavior,
  DA_RenataGlasc19: renataBehavior,
  DA_Rell19: rellBehavior,
  DA_Taliyah19: taliyahBehavior,
  DA_Kaisa19: kaisaBehavior,
  DA_Yuumi19: yuumiBehavior,
  DA_Pyke19: pykeBehavior,
  DA_Qiyana19: qiyanaBehavior,
  DA_Samira19: samiraBehavior,
  DA_Senna19: sennaBehavior,
  DA_Seraphine19_Indie: seraphineBehavior,
  DA_Sett19: settBehavior,
  DA_Shyvana19: shyvanaBehavior,
  DA_Smeech19: smeechBehavior,
  DA_Syndra19: syndraBehavior,
  DA_Jhin19: jhinBehavior,
  DA_Kennen19: kennenBehavior,
  DA_Kayle19: kayleBehavior,
  DA_Swain19: swainBehavior,
  DA_Evelynn19: evelynnBehavior,
  DA_Lulu19: luluBehavior,
  DA_Mordekaiser19: mordekaiserBehavior,
  DA_Olaf19: olafBehavior,
  DA_Sona19: sonaBehavior,
  DA_Teemo19: teemoBehavior,
  DA_TwistedFate19: twistedFateBehavior,
  DA_Zeri19: zeriBehavior,
  DA_Ziggs19: ziggsBehavior,
  DA_Yone19: yoneBehavior,
  DA_Yunara19: yunaraBehavior,
  DA_Vayne19: vayneBehavior,
  DA_Varus19: varusBehavior,
  DA_Vi19: viBehavior,
  DA_Viego19: viegoBehavior,
  DA_Vladimir19: vladimirBehavior,
  DA_Katarina19: katarinaBehavior,
  DA_Lillia19: lilliaBehavior,
  DA_Taric19: taricBehavior,
  DA_Annie19: annieBehavior,
  DA_Illaoi19: illaoiBehavior,
  DA_Lucian19: lucianBehavior,
  DA_Renekton19: renektonBehavior,
  DA_Tristana19: tristanaBehavior,
  DA_Amumu19: amumuBehavior,
  DA_Draven19: dravenBehavior,
  DA_Malzahar19: malzaharBehavior,
  DA_Garen19: garenBehavior,
  DA_Jinx19: jinxBehavior,
  DA_Mel19: melBehavior,
  DA_Wukong19: wukongBehavior,
  DA_Yorick19: yorickBehavior,
  DA_Zac19: zacBehavior,
  DA_LeeSin19: leeSinBehavior,
  DA_BaronNashor19: baronNashorBehavior,
  DA_Rakan19: rakanBehavior,
};

export function championBehaviorFor(championId: string): ChampionBehavior | undefined {
  return championBehaviors[championId];
}

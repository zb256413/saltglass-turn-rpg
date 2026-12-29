// Saltglass. Shared field guide, explicit values for the independent starter and the reference.
// Indexes are 0 for the far row, 1 for the middle, 2 for the near row.
export const lanes = ['一排','二排','三排'];
export const heroes = [
  {id:'fox',name:'赤杏',role:'引潮剑士',hp:39,power:8,kit:['cut','wash','break','guard'],tint:'#f77a49'},
  {id:'hare',name:'银栎',role:'追电使',hp:29,power:6,kit:['cut','arc','seal','guard'],tint:'#82bdff'},
  {id:'owl',name:'苔团',role:'花房药师',hp:32,power:5,kit:['cut','heal','revive','guard'],tint:'#7ad2aa'}
];
export const moves = {
  cut:    {name:'直击',target:'foe',cost:-1,hint:'同排多 3 点伤害'},
  guard:  {name:'守势',target:'self',cost:-1,ward:12,hint:'自身护盾 +12'},
  wash:   {name:'引潮斩',target:'foe',cost:1,base:6,hint:'伤害 6 · 浸湿两回合'},
  break:  {name:'碎壳',target:'foe',cost:3,base:15,bonus:5,hint:'卸甲 · 伤害 15 或 20'},
  arc:    {name:'连闪',target:'foe',cost:2,base:8,bonus:10,splash:6,hint:'湿排 18 · 传导 6'},
  seal:   {name:'封流',target:'foe',cost:3,base:12,hint:'湿排 12 · 取消预告'},
  heal:   {name:'敷药',target:'hurt',cost:1,base:11,bonus:5,hint:'治疗 11 · 湿排 16'},
  revive: {name:'回灯',target:'down',cost:3,base:15,hint:'复活至 15 · 每战一次'}
};
// Directional enemy formulas use the absolute round number. Patterns wrap.
// Lane index can be an integer, an array, 'all', 'tide', or 'own'.
// Armour functions use the same code as attacks. 'all' in a ward includes the caster.
const hit=(label,where,value)=>({label,where,value,kind:'hit'});
const bolt=(label,where,value)=>({label,where,value,kind:'volt'});
const coat=(label,where,value)=>({label,where,value,kind:'coat'});
export const species = {
  crab:{name:'盐螯',armor:6,pattern:[hit('横撞',2,13),hit('重砸',0,16),hit('扑击',1,14)]},
  spike:{name:'针冕',armor:0,pattern:[bolt('落雷','tide',9),bolt('放电',2,11),bolt('雷刺','all',5)]},
  shell:{name:'灯螺',armor:4,pattern:[coat('结晶','all',4),hit('飞壳',1,12),bolt('潮灯','tide',8)]},
  ray:{name:'风鳐',armor:8,pattern:[bolt('伏流','tide',11),hit('双翼',[0,2],12),bolt('风暴','all',7)],
       shifted:[bolt('雷幕','all',9),hit('沉翼',[0,1],16),bolt('掣电','tide',16)],
       surge:bolt('逆潮','all',10)}
};
// Each group also defines the enemy action order, independent of height.
export const sites = {
  dock:{id:'dock',name:'盐阶渡口',short:'渡口',act:'01',tide:[1,2,1,0],
        enemies:[['crab',0,37],['spike',1,31]],
        line:'湖面照得见第二个太阳。药箱里的幼苗只剩下两片叶子。',
        advice:'先看对岸的预告。银栎用连闪打湿排能抽干水，针冕的落雷便少 6 点伤害。'},
  mill:{id:'mill',name:'失声风车',short:'风车',act:'02',tide:[2,1,0,1],
        enemies:[['shell',1,28],['crab',2,46],['spike',0,35]],
        line:'风车的叶片缝进了盐壳。赤杏听见一个孩子在叶轮里敲信号。',
        advice:'灯螺先为全队加甲。赤杏能碎壳，银栎也可以用封流先截住它。'},
  reef:{id:'reef',name:'镜骨长礁',short:'长礁',act:'02',tide:[0,2,0,1],
        enemies:[['spike',2,38],['crab',1,48],['shell',0,28]],
        line:'礁石里躲着海鸟。幼鸟正学第一声叫，翅膀上却压着硬壳。',
        advice:'晶核增强连闪的主击和传导。先造水，再放电，试试同时击中两排。'},
  house:{id:'house',name:'空中花房',short:'花房',act:'03',tide:[1,0,2,1],
        enemies:[['ray',1,90],['shell',0,18],['spike',2,23]],
        line:'风鳐守在花房最后一扇玻璃前。它在替一片干枯的湖存着雨。',
        advice:'风鳐第一次降至 45 生命以下或正好 45，会立即改用全排逆潮。提前封流可免去这一次。'}
};
export const relics = {
  sail:{name:'白帆',action:'托起风车',help:'永久增加每人 7 点生命上限，立刻补足新增的 7 点。',route:'mill'},
  prism:{name:'晶核',action:'凿开长礁',help:'今后连闪对主目标多 3 点，对每名传导目标多 2 点。',route:'reef'},
  dew:{name:'甘露',action:'留下半瓶雨',help:'出发前额外恢复全队 14 点生命，敷药永久多治疗 4 点。',route:'house'},
  fuse:{name:'电匣',action:'接通旧灯',help:'终战每回合开始多 1 枚火花。包括第一回合。',route:'house'}
};
export const chapters=[['sail','prism'],['dew','fuse']];
// On travel first apply the new max bonus if any, then to EVERY member apply
// min(max, max(8, hp) + 8 + current sail/dew pick bonus [7/14]).
// New encounter: lanes reset, 2 sparks (+ fuse), all wards and action flags reset.
export const camp={floor:8,provision:8,sail:7,dew:14,dewHeal:4,prism:3,relay:2};
export const limits={rounds:8,sparks:5,wetBolt:6,face:3,opening:2};

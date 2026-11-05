/* ============================================================
   物品组件生成器 —— 交互逻辑
   组件类型：food（食物组件）、consumable（消耗组件）、output（组件输出，默认存在且不可删除）
   ============================================================ */
(function () {
	'use strict';

	/* 画布世界的大小（组件坐标的取值范围） */
	var WORLD = { w: 4000, h: 3000 };

	/* 组件尺寸兜底值（真实尺寸会从 DOM 实测后覆盖） */
	var DEFAULT_SIZES = {
		food: { w: 304, h: 286 },
		consumable: { w: 304, h: 396 },
		effect: { w: 304, h: 231 },
		status_effect: { w: 304, h: 451 },
		glider: { w: 304, h: 121 },
		output: { w: 304, h: 304 }
	};

	/* 消耗组件 animation 可选值 */
	var ANIMATIONS = [
		{ value: 'none', label: '无动作' },
		{ value: 'eat', label: '食用' },
		{ value: 'drink', label: '饮用' },
		{ value: 'block', label: '格挡' },
		{ value: 'bow', label: '拉弓' },
		{ value: 'brush', label: '清刷' },
		{ value: 'crossbow', label: '拉弩' },
		{ value: 'spear', label: '矛蓄力' },
		{ value: 'trident', label: '三叉戟蓄力' },
		{ value: 'spyglass', label: '望远镜眺望' },
		{ value: 'toot_horn', label: '吹号角' },
		{ value: 'bundle', label: '收纳袋使用' }
	];

	/* 使用效果组件 type 可选值（决定它下面显示哪些属性） */
	var EFFECT_TYPES = [
		{ value: 'apply_effects', label: '添加状态效果' },
		{ value: 'clear_all_effects', label: '移除所有效果' },
		{ value: 'play_sound', label: '播放声音' },
		{ value: 'remove_effects', label: '移除指定效果' },
		{ value: 'teleport_randomly', label: '随机传送' }
	];

	/* 状态效果 id 可选值：取自中文 Minecraft Wiki「状态效果列表」的 ID 列（不用数字 id） */
	var EFFECT_IDS = [
		{ value: 'speed', label: '迅捷' },
		{ value: 'slowness', label: '缓慢' },
		{ value: 'haste', label: '急迫' },
		{ value: 'mining_fatigue', label: '挖掘疲劳' },
		{ value: 'strength', label: '力量' },
		{ value: 'instant_health', label: '瞬间治疗' },
		{ value: 'instant_damage', label: '瞬间伤害' },
		{ value: 'jump_boost', label: '跳跃提升' },
		{ value: 'nausea', label: '反胃' },
		{ value: 'regeneration', label: '生命恢复' },
		{ value: 'resistance', label: '抗性提升' },
		{ value: 'fire_resistance', label: '抗火' },
		{ value: 'water_breathing', label: '水下呼吸' },
		{ value: 'invisibility', label: '隐身' },
		{ value: 'blindness', label: '失明' },
		{ value: 'night_vision', label: '夜视' },
		{ value: 'hunger', label: '饥饿' },
		{ value: 'weakness', label: '虚弱' },
		{ value: 'poison', label: '中毒' },
		{ value: 'wither', label: '凋零' },
		{ value: 'health_boost', label: '生命提升' },
		{ value: 'absorption', label: '伤害吸收' },
		{ value: 'saturation', label: '饱和' },
		{ value: 'glowing', label: '发光' },
		{ value: 'levitation', label: '飘浮' },
		{ value: 'luck', label: '幸运' },
		{ value: 'unluck', label: '霉运' },
		{ value: 'fatal_poison', label: '中毒（致命）' },
		{ value: 'slow_falling', label: '缓降' },
		{ value: 'conduit_power', label: '潮涌能量' },
		{ value: 'dolphins_grace', label: '海豚的恩惠' },
		{ value: 'bad_omen', label: '不祥之兆' },
		{ value: 'hero_of_the_village', label: '村庄英雄' },
		{ value: 'darkness', label: '黑暗' },
		{ value: 'trial_omen', label: '试炼之兆' },
		{ value: 'wind_charged', label: '蓄风' },
		{ value: 'weaving', label: '盘丝' },
		{ value: 'oozing', label: '渗浆' },
		{ value: 'infested', label: '寄生' },
		{ value: 'raid_omen', label: '袭击之兆' },
		{ value: 'breath_of_the_nautilus', label: '鹦鹉螺之息' }
	];

	/* 染料颜色（旗帜图案 / 基础颜色等用） */
	var DYE_COLORS = [
		{ value: 'white', label: '白色 (white)' },
		{ value: 'orange', label: '橙色 (orange)' },
		{ value: 'magenta', label: '品红色 (magenta)' },
		{ value: 'light_blue', label: '淡蓝色 (light_blue)' },
		{ value: 'yellow', label: '黄色 (yellow)' },
		{ value: 'lime', label: '黄绿色 (lime)' },
		{ value: 'pink', label: '粉红色 (pink)' },
		{ value: 'gray', label: '灰色 (gray)' },
		{ value: 'light_gray', label: '淡灰色 (light_gray)' },
		{ value: 'cyan', label: '青色 (cyan)' },
		{ value: 'purple', label: '紫色 (purple)' },
		{ value: 'blue', label: '蓝色 (blue)' },
		{ value: 'brown', label: '棕色 (brown)' },
		{ value: 'green', label: '绿色 (green)' },
		{ value: 'red', label: '红色 (red)' },
		{ value: 'black', label: '黑色 (black)' }
	];

	/* Java版属性 ID（取自中文 Minecraft Wiki「属性」- 已知属性项 - Java版，选项名用属性名称） */
	var ATTRIBUTES = [
		{ value: 'air_drag_modifier', label: '空气阻力修正系数' },
		{ value: 'armor', label: '护甲值' },
		{ value: 'armor_toughness', label: '盔甲韧性' },
		{ value: 'attack_damage', label: '攻击伤害' },
		{ value: 'attack_knockback', label: '击退' },
		{ value: 'attack_speed', label: '攻击速度' },
		{ value: 'below_name_distance', label: '名牌分数距离' },
		{ value: 'block_break_speed', label: '方块破坏速度' },
		{ value: 'block_interaction_range', label: '方块交互距离' },
		{ value: 'bounciness', label: '弹性' },
		{ value: 'burning_time', label: '着火时间' },
		{ value: 'camera_distance', label: '摄像机距离' },
		{ value: 'entity_interaction_range', label: '实体交互距离' },
		{ value: 'explosion_knockback_resistance', label: '爆炸击退抗性' },
		{ value: 'fall_damage_multiplier', label: '摔落伤害倍数' },
		{ value: 'flying_speed', label: '飞行速度' },
		{ value: 'follow_range', label: '生物跟随距离' },
		{ value: 'friction_modifier', label: '摩擦力修正系数' },
		{ value: 'gravity', label: '重力' },
		{ value: 'jump_strength', label: '跳跃力度' },
		{ value: 'knockback_resistance', label: '击退抗性' },
		{ value: 'luck', label: '幸运值' },
		{ value: 'max_absorption', label: '最大伤害吸收值' },
		{ value: 'max_health', label: '最大生命值' },
		{ value: 'mining_efficiency', label: '挖掘效率' },
		{ value: 'movement_efficiency', label: '移动效率' },
		{ value: 'movement_speed', label: '速度' },
		{ value: 'name_tag_distance', label: '名牌距离' },
		{ value: 'oxygen_bonus', label: '额外氧气' },
		{ value: 'safe_fall_distance', label: '安全摔落高度' },
		{ value: 'scale', label: '尺寸' },
		{ value: 'spawn_reinforcements', label: '僵尸增援' },
		{ value: 'sneaking_speed', label: '潜行速度' },
		{ value: 'step_height', label: '最大行走高度' },
		{ value: 'submerged_mining_speed', label: '水下挖掘速度' },
		{ value: 'sweeping_damage_ratio', label: '横扫伤害比率' },
		{ value: 'tempt_range', label: '生物引诱范围' },
		{ value: 'water_movement_efficiency', label: '水中移动效率' },
		{ value: 'waypoint_transmit_range', label: '路径点传输距离' },
		{ value: 'waypoint_receive_range', label: '路径点接收距离' }
	];

	/* 旗帜图案（取 banner 目录下的贴图文件名，即图案 ID；名称翻译为中文） */
	var BANNER_PATTERNS = [
		{ value: 'base', label: '底色' },
		{ value: 'border', label: '边框' },
		{ value: 'bricks', label: '砖纹' },
		{ value: 'circle', label: '圆形' },
		{ value: 'creeper', label: '苦力怕' },
		{ value: 'cross', label: '交叉' },
		{ value: 'curly_border', label: '波纹边' },
		{ value: 'diagonal_left', label: '左斜纹' },
		{ value: 'diagonal_right', label: '右斜纹' },
		{ value: 'diagonal_up_left', label: '左上斜纹' },
		{ value: 'diagonal_up_right', label: '右上斜纹' },
		{ value: 'flow', label: '涡流' },
		{ value: 'flower', label: '花朵' },
		{ value: 'globe', label: '地球' },
		{ value: 'gradient', label: '渐变' },
		{ value: 'gradient_up', label: '上渐变' },
		{ value: 'guster', label: '旋风' },
		{ value: 'half_horizontal', label: '上半边' },
		{ value: 'half_horizontal_bottom', label: '下半边' },
		{ value: 'half_vertical', label: '左半边' },
		{ value: 'half_vertical_right', label: '右半边' },
		{ value: 'mojang', label: 'Mojang徽标' },
		{ value: 'piglin', label: '猪鼻' },
		{ value: 'rhombus', label: '菱形' },
		{ value: 'skull', label: '骷髅' },
		{ value: 'small_stripes', label: '竖条纹' },
		{ value: 'square_bottom_left', label: '左下角方块' },
		{ value: 'square_bottom_right', label: '右下角方块' },
		{ value: 'square_top_left', label: '左上角方块' },
		{ value: 'square_top_right', label: '右上角方块' },
		{ value: 'straight_cross', label: '正十字' },
		{ value: 'stripe_bottom', label: '底横条' },
		{ value: 'stripe_center', label: '中横条' },
		{ value: 'stripe_downleft', label: '左下斜条' },
		{ value: 'stripe_downright', label: '右下斜条' },
		{ value: 'stripe_left', label: '左侧竖条' },
		{ value: 'stripe_middle', label: '中竖条' },
		{ value: 'stripe_right', label: '右侧竖条' },
		{ value: 'stripe_top', label: '顶横条' },
		{ value: 'triangles_bottom', label: '底部波纹' },
		{ value: 'triangles_top', label: '顶部波纹' },
		{ value: 'triangle_bottom', label: '底部三角' },
		{ value: 'triangle_top', label: '顶部三角' }
	];

	/* 方块实体 ID（取自中文 Minecraft Wiki「方块实体数据格式」的方块实体数据列表） */
	var BLOCK_ENTITY_IDS = [
		{ value: 'banner', label: '旗帜' },
		{ value: 'barrel', label: '木桶' },
		{ value: 'beacon', label: '信标' },
		{ value: 'bed', label: '床' },
		{ value: 'beehive', label: '蜂巢/蜂箱' },
		{ value: 'bell', label: '钟' },
		{ value: 'blast_furnace', label: '高炉' },
		{ value: 'brewing_stand', label: '酿造台' },
		{ value: 'brushable_block', label: '可疑的沙子/沙砾' },
		{ value: 'calibrated_sculk_sensor', label: '校频幽匿感测体' },
		{ value: 'campfire', label: '营火' },
		{ value: 'chest', label: '箱子/铜箱子' },
		{ value: 'chiseled_bookshelf', label: '雕纹书架' },
		{ value: 'command_block', label: '命令方块' },
		{ value: 'comparator', label: '红石比较器' },
		{ value: 'conduit', label: '潮涌核心' },
		{ value: 'copper_golem_statue', label: '铜傀儡像' },
		{ value: 'crafter', label: '合成器' },
		{ value: 'creaking_heart', label: '嘎枝之心' },
		{ value: 'daylight_detector', label: '阳光探测器' },
		{ value: 'decorated_pot', label: '饰纹陶罐' },
		{ value: 'dispenser', label: '发射器' },
		{ value: 'dropper', label: '投掷器' },
		{ value: 'enchanting_table', label: '附魔台' },
		{ value: 'end_gateway', label: '末地折跃门' },
		{ value: 'end_portal', label: '末地传送门' },
		{ value: 'ender_chest', label: '末影箱' },
		{ value: 'furnace', label: '熔炉' },
		{ value: 'hanging_sign', label: '悬挂式告示牌' },
		{ value: 'hopper', label: '漏斗' },
		{ value: 'jigsaw', label: '拼图方块' },
		{ value: 'jukebox', label: '唱片机' },
		{ value: 'lectern', label: '讲台' },
		{ value: 'mob_spawner', label: '刷怪笼' },
		{ value: 'piston', label: '移动的活塞' },
		{ value: 'sculk_catalyst', label: '幽匿催发体' },
		{ value: 'sculk_sensor', label: '幽匿感测体' },
		{ value: 'sculk_shrieker', label: '幽匿尖啸体' },
		{ value: 'shelf', label: '展示架' },
		{ value: 'shulker_box', label: '潜影盒' },
		{ value: 'sign', label: '告示牌' },
		{ value: 'skull', label: '生物头颅' },
		{ value: 'smoker', label: '烟熏炉' },
		{ value: 'structure_block', label: '结构方块' },
		{ value: 'test_block', label: '测试方块' },
		{ value: 'test_instance_block', label: '测试实例方块' },
		{ value: 'trial_spawner', label: '试炼刷怪笼' },
		{ value: 'trapped_chest', label: '陷阱箱' },
		{ value: 'vault', label: '宝库' }
	];

	/* 实体类型（取自中文 Minecraft Wiki「实体数据格式」的生物/弹射物/交通工具/其他实体表格） */
	var ENTITY_TYPES = [
		{
			group: '生物实体', items: [
				{ value: 'allay', label: '悦灵' }, { value: 'armadillo', label: '犰狳' }, { value: 'armor_stand', label: '盔甲架' },
				{ value: 'axolotl', label: '美西螈' }, { value: 'bat', label: '蝙蝠' }, { value: 'bee', label: '蜜蜂' },
				{ value: 'blaze', label: '烈焰人' }, { value: 'breeze', label: '旋风人' }, { value: 'camel', label: '骆驼' },
				{ value: 'cat', label: '猫' }, { value: 'cave_spider', label: '洞穴蜘蛛' }, { value: 'chicken', label: '鸡' },
				{ value: 'cod', label: '鳕鱼' }, { value: 'copper_golem', label: '铜傀儡' }, { value: 'cow', label: '牛' },
				{ value: 'creaking', label: '嘎枝' }, { value: 'creeper', label: '苦力怕' }, { value: 'dolphin', label: '海豚' },
				{ value: 'donkey', label: '驴' }, { value: 'drowned', label: '溺尸' }, { value: 'elder_guardian', label: '远古守卫者' },
				{ value: 'ender_dragon', label: '末影龙' }, { value: 'enderman', label: '末影人' }, { value: 'endermite', label: '末影螨' },
				{ value: 'evoker', label: '唤魔者' }, { value: 'fox', label: '狐狸' }, { value: 'frog', label: '青蛙' },
				{ value: 'ghast', label: '恶魂' }, { value: 'giant', label: '巨人' }, { value: 'glow_squid', label: '发光鱿鱼' },
				{ value: 'goat', label: '山羊' }, { value: 'guardian', label: '守卫者' }, { value: 'happy_ghast', label: '快乐恶魂' },
				{ value: 'hoglin', label: '疣猪兽' }, { value: 'horse', label: '马' }, { value: 'husk', label: '尸壳' },
				{ value: 'illusioner', label: '幻术师' }, { value: 'iron_golem', label: '铁傀儡' }, { value: 'llama', label: '羊驼' },
				{ value: 'magma_cube', label: '岩浆怪' }, { value: 'mannequin', label: '玩家模型' }, { value: 'mooshroom', label: '哞菇' },
				{ value: 'mule', label: '骡' }, { value: 'nautilus', label: '鹦鹉螺' }, { value: 'ocelot', label: '豹猫' },
				{ value: 'panda', label: '熊猫' }, { value: 'parrot', label: '鹦鹉' }, { value: 'player', label: '玩家' },
				{ value: 'phantom', label: '幻翼' }, { value: 'pig', label: '猪' }, { value: 'piglin', label: '猪灵' },
				{ value: 'piglin_brute', label: '猪灵蛮兵' }, { value: 'pillager', label: '掠夺者' }, { value: 'polar_bear', label: '北极熊' },
				{ value: 'pufferfish', label: '河豚' }, { value: 'rabbit', label: '兔子' }, { value: 'ravager', label: '劫掠兽' },
				{ value: 'salmon', label: '鲑鱼' }, { value: 'sheep', label: '绵羊' }, { value: 'shulker', label: '潜影贝' },
				{ value: 'silverfish', label: '蠹虫' }, { value: 'skeleton', label: '骷髅' }, { value: 'skeleton_horse', label: '骷髅马' },
				{ value: 'slime', label: '史莱姆' }, { value: 'sniffer', label: '嗅探兽' }, { value: 'snow_golem', label: '雪傀儡' },
				{ value: 'spider', label: '蜘蛛' }, { value: 'squid', label: '鱿鱼' }, { value: 'stray', label: '流浪者' },
				{ value: 'strider', label: '炽足兽' }, { value: 'sulfur_cube', label: '硫方怪' }, { value: 'tadpole', label: '蝌蚪' },
				{ value: 'trader_llama', label: '行商羊驼' }, { value: 'tropical_fish', label: '热带鱼' }, { value: 'turtle', label: '海龟' },
				{ value: 'vex', label: '恼鬼' }, { value: 'villager', label: '村民' }, { value: 'vindicator', label: '卫道士' },
				{ value: 'wandering_trader', label: '流浪商人' }, { value: 'warden', label: '监守者' }, { value: 'witch', label: '女巫' },
				{ value: 'wither', label: '凋灵' }, { value: 'wither_skeleton', label: '凋灵骷髅' }, { value: 'wolf', label: '狼' },
				{ value: 'zombie', label: '僵尸' }, { value: 'zombie_horse', label: '僵尸马' }, { value: 'zombie_nautilus', label: '僵尸鹦鹉螺' },
				{ value: 'zombified_piglin', label: '僵尸猪灵' }, { value: 'zombie_villager', label: '僵尸村民' }, { value: 'zoglin', label: '僵尸疣猪兽' }
			]
		},
		{
			group: '弹射物实体', items: [
				{ value: 'arrow', label: '箭' }, { value: 'breeze_wind_charge', label: '旋风人风弹' }, { value: 'dragon_fireball', label: '末影龙火球' },
				{ value: 'egg', label: '掷出的鸡蛋' }, { value: 'ender_pearl', label: '掷出的末影珍珠' }, { value: 'experience_bottle', label: '掷出的附魔之瓶' },
				{ value: 'fireball', label: '火球' }, { value: 'fishing_bobber', label: '浮漂' }, { value: 'lingering_potion', label: '滞留药水' },
				{ value: 'llama_spit', label: '羊驼唾沫' }, { value: 'shulker_bullet', label: '潜影弹' }, { value: 'small_fireball', label: '小火球' },
				{ value: 'snowball', label: '雪球' }, { value: 'spectral_arrow', label: '光灵箭' }, { value: 'splash_potion', label: '喷溅药水' },
				{ value: 'trident', label: '三叉戟' }, { value: 'wind_charge', label: '风弹' }, { value: 'wither_skull', label: '凋灵之首' }
			]
		},
		{
			group: '交通工具实体', items: [
				{ value: 'acacia_boat', label: '金合欢木船' }, { value: 'acacia_chest_boat', label: '金合欢木运输船' },
				{ value: 'birch_boat', label: '白桦木船' }, { value: 'birch_chest_boat', label: '白桦木运输船' },
				{ value: 'cherry_boat', label: '樱花木船' }, { value: 'cherry_chest_boat', label: '樱花木运输船' },
				{ value: 'dark_oak_boat', label: '深色橡木船' }, { value: 'dark_oak_chest_boat', label: '深色橡木运输船' },
				{ value: 'jungle_boat', label: '丛林木船' }, { value: 'jungle_chest_boat', label: '丛林木运输船' },
				{ value: 'mangrove_boat', label: '红树木船' }, { value: 'mangrove_chest_boat', label: '红树木运输船' },
				{ value: 'oak_boat', label: '橡木船' }, { value: 'oak_chest_boat', label: '橡木运输船' },
				{ value: 'pale_oak_boat', label: '苍白橡木船' }, { value: 'pale_oak_chest_boat', label: '苍白橡木运输船' },
				{ value: 'bamboo_raft', label: '竹筏' }, { value: 'bamboo_chest_raft', label: '运输竹筏' },
				{ value: 'minecart', label: '矿车' }, { value: 'chest_minecart', label: '运输矿车' },
				{ value: 'command_block_minecart', label: '命令方块矿车' }, { value: 'furnace_minecart', label: '动力矿车' },
				{ value: 'hopper_minecart', label: '漏斗矿车' }, { value: 'spawner_minecart', label: '刷怪笼矿车' },
				{ value: 'tnt_minecart', label: 'TNT矿车' }
			]
		},
		{
			group: '其他实体', items: [
				{ value: 'area_effect_cloud', label: '区域效果云' }, { value: 'block_display', label: '方块展示实体' },
				{ value: 'end_crystal', label: '末地水晶' }, { value: 'evoker_fangs', label: '唤魔者尖牙' },
				{ value: 'experience_orb', label: '经验球' }, { value: 'eye_of_ender', label: '末影之眼' },
				{ value: 'falling_block', label: '下落的方块' }, { value: 'firework_rocket', label: '烟花火箭' },
				{ value: 'interaction', label: '交互实体' }, { value: 'item', label: '物品' },
				{ value: 'item_display', label: '物品展示实体' }, { value: 'item_frame', label: '物品展示框' },
				{ value: 'leash_knot', label: '拴绳结' }, { value: 'lightning_bolt', label: '闪电束' },
				{ value: 'marker', label: '标记' }, { value: 'ominous_item_spawner', label: '不祥之物生成器' },
				{ value: 'painting', label: '画' }, { value: 'text_display', label: '文本展示实体' },
				{ value: 'tnt', label: '被激活的TNT' }
			]
		}
	];

	/* 数据组件定义（字段来自中文 Minecraft Wiki「数据组件」的数据格式）
	   kind: bool/int/float/string/select/empty/union；wrap: list 表示值是"单条目列表"
	   注意：字段的 key 是组件对象上的内部键，不能与 id/type/x/y 冲突；
	        若与生成代码里的字段名不同，用 out 指定实际输出的字段名。 */
	/* 方块状态属性（取自中文 Minecraft Wiki「方块状态」- 方块状态列表 - Java版 的「方块属性 / 接受值」）
	   同名属性合并规则：取值都是整数的按最大值合并成 0~max（或 from~max），其余按并集合并。 */
	function bsRange(from, to) {
		var a = [];
		for (var i = from; i <= to; i++) { a.push(String(i)); }
		return a;
	}
	function bsList(s) { return s.split(' '); }

	var BS_BOOL_NAMES = bsList('attached berries bloom bottom can_summon conditional cracked crafting disarmed down drag enabled extended eye hanging has_book has_bottle_0 has_bottle_1 has_bottle_2 has_record in_wall inverted lit locked natural occupied ominous open persistent powered short shrieking signal_fire snowy tip triggered unstable up waterlogged');
	BS_BOOL_NAMES = BS_BOOL_NAMES.concat(bsList('slot_0_occupied slot_1_occupied slot_2_occupied slot_3_occupied slot_4_occupied slot_5_occupied'));

	var BS_INT_DEFS = [
		['age', 0, 25], ['bites', 0, 6], ['candles', 1, 4], ['charges', 0, 4], ['delay', 1, 4],
		['distance', 0, 7], ['dusted', 0, 3], ['eggs', 1, 4], ['flower_amount', 1, 4], ['hatch', 0, 2],
		['hydration', 0, 3], ['layers', 1, 8], ['level', 0, 15], ['moisture', 0, 7], ['note', 0, 24],
		['pickles', 1, 4], ['power', 0, 15], ['rotation', 0, 15], ['segment_amount', 1, 4], ['stage', 0, 1]
	];

	var BS_ENUM_DEFS = [
		['attachment', 'floor ceiling single_wall double_wall'],
		['axis', 'x y z'],
		['copper_golem_pose', 'standing sitting running star'],
		['creaking_heart_state', 'uprooted dormant awake'],
		['east', 'true false none side up low tall'],
		['face', 'floor wall ceiling'],
		['facing', 'north east south west up down'],
		['half', 'top bottom upper lower'],
		['hinge', 'left right'],
		['instrument', 'harp basedrum snare hat bass flute bell guitar chime xylophone iron_xylophone cow_bell didgeridoo bit banjo pling zombie skeleton creeper dragon wither_skeleton piglin custom_head'],
		['leaves', 'none small large'],
		['mode', 'compare subtract save load corner data start fail log accept'],
		['north', 'true false none side up low tall'],
		['orientation', 'down_east down_north down_south down_west east_up north_up south_up up_east up_north up_south up_west west_up'],
		['part', 'head foot'],
		['potent_sulfur_state', 'dry wet dormant erupting continuous'],
		['sculk_sensor_phase', 'inactive active cooldown'],
		['shape', 'north_south east_west ascending_east ascending_west ascending_north ascending_south south_east south_west north_west north_east straight inner_left inner_right outer_left outer_right'],
		['side_chain', 'unconnected right center left'],
		['south', 'true false none side up low tall'],
		['thickness', 'tip tip_merge frustum middle base'],
		['tilt', 'none unstable partial full'],
		['trial_spawner_state', 'inactive waiting_for_players active waiting_for_reward_ejection ejecting_reward cooldown'],
		['type', 'single left right normal sticky top bottom double'],
		['vault_state', 'inactive active unlocking ejecting'],
		['vertical_direction', 'up down'],
		['west', 'true false none side up low tall']
	];

	/* 属性名 → 可选值 + 取值类型 */
	var BLOCK_STATE_PROPS = [];
	BS_BOOL_NAMES.forEach(function (n) { BLOCK_STATE_PROPS.push({ name: n, values: ['true', 'false'], kind: 'bool' }); });
	BS_INT_DEFS.forEach(function (d) { BLOCK_STATE_PROPS.push({ name: d[0], values: bsRange(d[1], d[2]), kind: 'int' }); });
	BS_ENUM_DEFS.forEach(function (d) { BLOCK_STATE_PROPS.push({ name: d[0], values: bsList(d[1]), kind: 'enum' }); });

	/* 属性名下拉（按取值类型分组） */
	var BLOCK_STATE_PROP_OPTIONS = [
		{ group: '布尔值', items: BS_BOOL_NAMES.map(function (n) { return { value: n, label: n }; }) },
		{ group: '数值', items: BS_INT_DEFS.map(function (d) { return { value: d[0], label: d[0] }; }) },
		{ group: '枚举', items: BS_ENUM_DEFS.map(function (d) { return { value: d[0], label: d[0] }; }) }
	];

	/* 方块 ID 表（「方块ID」组件的「方块名称」下拉用）
	   来源：assets/minecraft/textures/block 的贴图文件名 —— 去掉 _top / _bottom / _foot_east / stage0 / _lit 等
	   状态后缀后按同名合并去重，因此部分方块（楼梯、台阶、墙等复用贴图的）不在此表中。
	   中文名对齐中文 Minecraft Wiki / 官方 zh_cn 语言文件；数据格式：[方块ID, 中文名]。 */
	var BLOCK_ID_DEFS = [
		['acacia_door', '金合欢木门'],
		['acacia_hanging_sign', '悬挂式金合欢木告示牌'],
		['acacia_leaves', '金合欢树叶'],
		['acacia_log', '金合欢原木'],
		['acacia_planks', '金合欢木板'],
		['acacia_sapling', '金合欢树苗'],
		['acacia_shelf', '金合欢木展示架'],
		['acacia_sign', '金合欢木告示牌'],
		['acacia_trapdoor', '金合欢木活板门'],
		['activator_rail', '激活铁轨'],
		['allium', '绒球葱'],
		['amethyst_block', '紫水晶块'],
		['amethyst_cluster', '紫水晶簇'],
		['ancient_debris', '远古残骸'],
		['andesite', '安山岩'],
		['anvil', '铁砧'],
		['attached_melon_stem', '结果的西瓜茎'],
		['attached_pumpkin_stem', '结果的南瓜茎'],
		['azalea', '杜鹃花丛'],
		['azalea_leaves', '杜鹃树叶'],
		['azure_bluet', '蓝花美耳草'],
		['bamboo', '竹子'],
		['bamboo_block', '竹块'],
		['bamboo_door', '竹门'],
		['bamboo_fence', '竹栅栏'],
		['bamboo_fence_gate', '竹栅栏门'],
		['bamboo_hanging_sign', '悬挂式竹告示牌'],
		['bamboo_mosaic', '竹马赛克'],
		['bamboo_planks', '竹板'],
		['bamboo_shelf', '竹展示架'],
		['bamboo_sign', '竹告示牌'],
		['bamboo_trapdoor', '竹活板门'],
		['barrel', '木桶'],
		['basalt', '玄武岩'],
		['beacon', '信标'],
		['bedrock', '基岩'],
		['bee_nest', '蜂巢'],
		['beehive', '蜂箱'],
		['beetroots', '甜菜根'],
		['bell', '钟'],
		['big_dripleaf', '大型垂滴叶'],
		['big_dripleaf_stem', '大型垂滴叶茎'],
		['birch_door', '白桦木门'],
		['birch_hanging_sign', '悬挂式白桦木告示牌'],
		['birch_leaves', '白桦树叶'],
		['birch_log', '白桦原木'],
		['birch_planks', '白桦木板'],
		['birch_sapling', '白桦树苗'],
		['birch_shelf', '白桦木展示架'],
		['birch_sign', '白桦木告示牌'],
		['birch_trapdoor', '白桦木活板门'],
		['black_bed', '黑色床'],
		['black_candle', '黑色蜡烛'],
		['black_concrete', '黑色混凝土'],
		['black_concrete_powder', '黑色混凝土粉末'],
		['black_glazed_terracotta', '黑色带釉陶瓦'],
		['black_shulker_box', '黑色潜影盒'],
		['black_stained_glass', '黑色染色玻璃'],
		['black_stained_glass_pane', '黑色染色玻璃板'],
		['black_terracotta', '黑色陶瓦'],
		['black_wool', '黑色羊毛'],
		['blackstone', '黑石'],
		['blast_furnace', '高炉'],
		['blue_bed', '蓝色床'],
		['blue_candle', '蓝色蜡烛'],
		['blue_concrete', '蓝色混凝土'],
		['blue_concrete_powder', '蓝色混凝土粉末'],
		['blue_glazed_terracotta', '蓝色带釉陶瓦'],
		['blue_ice', '蓝冰'],
		['blue_orchid', '兰花'],
		['blue_shulker_box', '蓝色潜影盒'],
		['blue_stained_glass', '蓝色染色玻璃'],
		['blue_stained_glass_pane', '蓝色染色玻璃板'],
		['blue_terracotta', '蓝色陶瓦'],
		['blue_wool', '蓝色羊毛'],
		['bone_block', '骨块'],
		['bookshelf', '书架'],
		['brain_coral', '脑纹珊瑚'],
		['brain_coral_block', '脑纹珊瑚块'],
		['brain_coral_fan', '脑纹珊瑚扇'],
		['brewing_stand', '酿造台'],
		['bricks', '红砖块'],
		['brown_bed', '棕色床'],
		['brown_candle', '棕色蜡烛'],
		['brown_concrete', '棕色混凝土'],
		['brown_concrete_powder', '棕色混凝土粉末'],
		['brown_glazed_terracotta', '棕色带釉陶瓦'],
		['brown_mushroom', '棕色蘑菇'],
		['brown_mushroom_block', '棕色蘑菇方块'],
		['brown_shulker_box', '棕色潜影盒'],
		['brown_stained_glass', '棕色染色玻璃'],
		['brown_stained_glass_pane', '棕色染色玻璃板'],
		['brown_terracotta', '棕色陶瓦'],
		['brown_wool', '棕色羊毛'],
		['bubble_coral', '气泡珊瑚'],
		['bubble_coral_block', '气泡珊瑚块'],
		['bubble_coral_fan', '气泡珊瑚扇'],
		['budding_amethyst', '紫水晶母岩'],
		['bush', '灌木丛'],
		['cactus', '仙人掌'],
		['cactus_flower', '仙人掌花'],
		['cake', '蛋糕'],
		['calcite', '方解石'],
		['calibrated_sculk_sensor', '校频幽匿感测体'],
		['campfire', '营火'],
		['candle', '蜡烛'],
		['carrots', '胡萝卜'],
		['cartography_table', '制图台'],
		['carved_pumpkin', '雕刻南瓜'],
		['cauldron', '炼药锅'],
		['cave_vines', '洞穴藤蔓'],
		['cave_vines_plant', '洞穴藤蔓植株'],
		['chain_command_block', '连锁型命令方块'],
		['cherry_door', '樱花木门'],
		['cherry_hanging_sign', '悬挂式樱花木告示牌'],
		['cherry_leaves', '樱花树叶'],
		['cherry_log', '樱花原木'],
		['cherry_planks', '樱花木板'],
		['cherry_sapling', '樱花树苗'],
		['cherry_shelf', '樱花木展示架'],
		['cherry_sign', '樱花木告示牌'],
		['cherry_trapdoor', '樱花木活板门'],
		['chipped_anvil', '开裂的铁砧'],
		['chiseled_bookshelf', '雕纹书架'],
		['chiseled_cinnabar', '雕纹朱砂'],
		['chiseled_copper', '雕纹铜块'],
		['chiseled_deepslate', '雕纹深板岩'],
		['chiseled_nether_bricks', '雕纹下界砖块'],
		['chiseled_polished_blackstone', '雕纹磨制黑石'],
		['chiseled_quartz_block', '雕纹石英块'],
		['chiseled_red_sandstone', '雕纹红砂岩'],
		['chiseled_resin_bricks', '雕纹树脂砖块'],
		['chiseled_sandstone', '雕纹砂岩'],
		['chiseled_stone_bricks', '雕纹石砖'],
		['chiseled_sulfur', '雕纹硫黄'],
		['chiseled_tuff', '雕纹凝灰岩'],
		['chiseled_tuff_bricks', '雕纹凝灰岩砖'],
		['chorus_flower', '紫颂花'],
		['chorus_plant', '紫颂植株'],
		['cinnabar', '朱砂'],
		['cinnabar_bricks', '朱砂砖'],
		['clay', '黏土'],
		['closed_eyeblossom', '闭合的眼眸花'],
		['coal_block', '煤炭块'],
		['coal_ore', '煤矿石'],
		['coarse_dirt', '砂土'],
		['cobbled_deepslate', '深板岩圆石'],
		['cobblestone', '圆石'],
		['cobweb', '蜘蛛网'],
		['cocoa', '可可果'],
		['command_block', '命令方块'],
		['comparator', '红石比较器'],
		['composter', '堆肥桶'],
		['conduit', '潮涌核心'],
		['copper_bars', '铜栏杆'],
		['copper_block', '铜块'],
		['copper_bulb', '铜灯'],
		['copper_chain', '铜链'],
		['copper_door', '铜门'],
		['copper_grate', '铜格栅'],
		['copper_lantern', '铜灯笼'],
		['copper_ore', '铜矿石'],
		['copper_torch', '铜火把'],
		['copper_trapdoor', '铜活板门'],
		['cornflower', '矢车菊'],
		['cracked_deepslate_bricks', '裂纹深板岩砖'],
		['cracked_deepslate_tiles', '裂纹深板岩瓦'],
		['cracked_nether_bricks', '裂纹下界砖块'],
		['cracked_polished_blackstone_bricks', '裂纹磨制黑石砖'],
		['cracked_stone_bricks', '裂纹石砖'],
		['crafter', '合成器'],
		['crafting_table', '工作台'],
		['creaking_heart', '嘎枝之心'],
		['crimson_door', '绯红木门'],
		['crimson_fungus', '绯红菌'],
		['crimson_hanging_sign', '悬挂式绯红木告示牌'],
		['crimson_nylium', '绯红菌岩'],
		['crimson_planks', '绯红木板'],
		['crimson_roots', '绯红菌索'],
		['crimson_shelf', '绯红木展示架'],
		['crimson_sign', '绯红木告示牌'],
		['crimson_stem', '绯红菌柄'],
		['crimson_trapdoor', '绯红木活板门'],
		['crying_obsidian', '哭泣的黑曜石'],
		['cut_copper', '切制铜块'],
		['cut_red_sandstone', '切制红砂岩'],
		['cut_sandstone', '切制砂岩'],
		['cyan_bed', '青色床'],
		['cyan_candle', '青色蜡烛'],
		['cyan_concrete', '青色混凝土'],
		['cyan_concrete_powder', '青色混凝土粉末'],
		['cyan_glazed_terracotta', '青色带釉陶瓦'],
		['cyan_shulker_box', '青色潜影盒'],
		['cyan_stained_glass', '青色染色玻璃'],
		['cyan_stained_glass_pane', '青色染色玻璃板'],
		['cyan_terracotta', '青色陶瓦'],
		['cyan_wool', '青色羊毛'],
		['damaged_anvil', '损坏的铁砧'],
		['dandelion', '蒲公英'],
		['dark_oak_door', '深色橡木门'],
		['dark_oak_hanging_sign', '悬挂式深色橡木告示牌'],
		['dark_oak_leaves', '深色橡树树叶'],
		['dark_oak_log', '深色橡木原木'],
		['dark_oak_planks', '深色橡木木板'],
		['dark_oak_sapling', '深色橡树树苗'],
		['dark_oak_shelf', '深色橡木展示架'],
		['dark_oak_sign', '深色橡木告示牌'],
		['dark_oak_trapdoor', '深色橡木活板门'],
		['dark_prismarine', '暗海晶石'],
		['daylight_detector', '阳光探测器'],
		['dead_brain_coral', '失活的脑纹珊瑚'],
		['dead_brain_coral_block', '失活的脑纹珊瑚块'],
		['dead_brain_coral_fan', '失活的脑纹珊瑚扇'],
		['dead_bubble_coral', '失活的气泡珊瑚'],
		['dead_bubble_coral_block', '失活的气泡珊瑚块'],
		['dead_bubble_coral_fan', '失活的气泡珊瑚扇'],
		['dead_bush', '枯萎的灌木'],
		['dead_fire_coral', '失活的火珊瑚'],
		['dead_fire_coral_block', '失活的火珊瑚块'],
		['dead_fire_coral_fan', '失活的火珊瑚扇'],
		['dead_horn_coral', '失活的鹿角珊瑚'],
		['dead_horn_coral_block', '失活的鹿角珊瑚块'],
		['dead_horn_coral_fan', '失活的鹿角珊瑚扇'],
		['dead_tube_coral', '失活的管珊瑚'],
		['dead_tube_coral_block', '失活的管珊瑚块'],
		['dead_tube_coral_fan', '失活的管珊瑚扇'],
		['deepslate', '深板岩'],
		['deepslate_bricks', '深板岩砖'],
		['deepslate_coal_ore', '深层煤矿石'],
		['deepslate_copper_ore', '深层铜矿石'],
		['deepslate_diamond_ore', '深层钻石矿石'],
		['deepslate_emerald_ore', '深层绿宝石矿石'],
		['deepslate_gold_ore', '深层金矿石'],
		['deepslate_iron_ore', '深层铁矿石'],
		['deepslate_lapis_ore', '深层青金石矿石'],
		['deepslate_redstone_ore', '深层红石矿石'],
		['deepslate_tiles', '深板岩瓦'],
		['detector_rail', '探测铁轨'],
		['diamond_block', '钻石块'],
		['diamond_ore', '钻石矿石'],
		['diorite', '闪长岩'],
		['dirt', '泥土'],
		['dirt_path', '土径'],
		['dispenser', '发射器'],
		['dragon_egg', '龙蛋'],
		['dried_ghast', '失水恶魂'],
		['dried_kelp_block', '干海带块'],
		['dripstone_block', '滴水石块'],
		['dropper', '投掷器'],
		['emerald_block', '绿宝石块'],
		['emerald_ore', '绿宝石矿石'],
		['enchanting_table', '附魔台'],
		['end_portal_frame', '末地传送门框架'],
		['end_rod', '末地烛'],
		['end_stone', '末地石'],
		['end_stone_bricks', '末地石砖'],
		['exposed_chiseled_copper', '斑驳的雕纹铜块'],
		['exposed_copper', '斑驳的铜块'],
		['exposed_copper_bars', '斑驳的铜栏杆'],
		['exposed_copper_bulb', '斑驳的铜灯'],
		['exposed_copper_chain', '斑驳的铜链'],
		['exposed_copper_door', '斑驳的铜门'],
		['exposed_copper_grate', '斑驳的铜格栅'],
		['exposed_copper_lantern', '斑驳的铜灯笼'],
		['exposed_copper_trapdoor', '斑驳的铜活板门'],
		['exposed_cut_copper', '斑驳的切制铜块'],
		['exposed_lightning_rod', '斑驳的避雷针'],
		['farmland', '耕地'],
		['fern', '蕨'],
		['fire', '火'],
		['fire_coral', '火珊瑚'],
		['fire_coral_block', '火珊瑚块'],
		['fire_coral_fan', '火珊瑚扇'],
		['firefly_bush', '萤火虫灌木丛'],
		['fletching_table', '制箭台'],
		['flower_pot', '花盆'],
		['flowering_azalea', '盛开的杜鹃花丛'],
		['flowering_azalea_leaves', '盛开的杜鹃树叶'],
		['frogspawn', '青蛙卵'],
		['frosted_ice', '霜冰'],
		['furnace', '熔炉'],
		['gilded_blackstone', '镶金黑石'],
		['glass', '玻璃'],
		['glass_pane', '玻璃板'],
		['glow_item_frame', '荧光物品展示框'],
		['glow_lichen', '发光地衣'],
		['glowstone', '荧石'],
		['gold_block', '金块'],
		['gold_ore', '金矿石'],
		['golden_dandelion', '金蒲公英'],
		['granite', '花岗岩'],
		['grass_block', '草方块'],
		['gravel', '沙砾'],
		['gray_bed', '灰色床'],
		['gray_candle', '灰色蜡烛'],
		['gray_concrete', '灰色混凝土'],
		['gray_concrete_powder', '灰色混凝土粉末'],
		['gray_glazed_terracotta', '灰色带釉陶瓦'],
		['gray_shulker_box', '灰色潜影盒'],
		['gray_stained_glass', '灰色染色玻璃'],
		['gray_stained_glass_pane', '灰色染色玻璃板'],
		['gray_terracotta', '灰色陶瓦'],
		['gray_wool', '灰色羊毛'],
		['green_bed', '绿色床'],
		['green_candle', '绿色蜡烛'],
		['green_concrete', '绿色混凝土'],
		['green_concrete_powder', '绿色混凝土粉末'],
		['green_glazed_terracotta', '绿色带釉陶瓦'],
		['green_shulker_box', '绿色潜影盒'],
		['green_stained_glass', '绿色染色玻璃'],
		['green_stained_glass_pane', '绿色染色玻璃板'],
		['green_terracotta', '绿色陶瓦'],
		['green_wool', '绿色羊毛'],
		['grindstone', '砂轮'],
		['hanging_roots', '垂根'],
		['hay_block', '干草捆'],
		['heavy_core', '沉重核心'],
		['honey_block', '蜂蜜块'],
		['honeycomb_block', '蜜脾块'],
		['hopper', '漏斗'],
		['horn_coral', '鹿角珊瑚'],
		['horn_coral_block', '鹿角珊瑚块'],
		['horn_coral_fan', '鹿角珊瑚扇'],
		['ice', '冰'],
		['iron_bars', '铁栏杆'],
		['iron_block', '铁块'],
		['iron_chain', '铁链'],
		['iron_door', '铁门'],
		['iron_ore', '铁矿石'],
		['iron_trapdoor', '铁活板门'],
		['item_frame', '物品展示框'],
		['jack_o_lantern', '南瓜灯'],
		['jigsaw', '拼图方块'],
		['jukebox', '唱片机'],
		['jungle_door', '丛林木门'],
		['jungle_hanging_sign', '悬挂式丛林木告示牌'],
		['jungle_leaves', '丛林树叶'],
		['jungle_log', '丛林原木'],
		['jungle_planks', '丛林木板'],
		['jungle_sapling', '丛林树苗'],
		['jungle_shelf', '丛林木展示架'],
		['jungle_sign', '丛林木告示牌'],
		['jungle_trapdoor', '丛林木活板门'],
		['kelp', '海带'],
		['kelp_plant', '海带植株'],
		['ladder', '梯子'],
		['lantern', '灯笼'],
		['lapis_block', '青金石块'],
		['lapis_ore', '青金石矿石'],
		['large_amethyst_bud', '大型紫晶芽'],
		['large_fern', '大型蕨'],
		['lava', '熔岩'],
		['leaf_litter', '枯叶堆'],
		['lectern', '讲台'],
		['lever', '拉杆'],
		['light_blue_bed', '淡蓝色床'],
		['light_blue_candle', '淡蓝色蜡烛'],
		['light_blue_concrete', '淡蓝色混凝土'],
		['light_blue_concrete_powder', '淡蓝色混凝土粉末'],
		['light_blue_glazed_terracotta', '淡蓝色带釉陶瓦'],
		['light_blue_shulker_box', '淡蓝色潜影盒'],
		['light_blue_stained_glass', '淡蓝色染色玻璃'],
		['light_blue_stained_glass_pane', '淡蓝色染色玻璃板'],
		['light_blue_terracotta', '淡蓝色陶瓦'],
		['light_blue_wool', '淡蓝色羊毛'],
		['light_gray_bed', '淡灰色床'],
		['light_gray_candle', '淡灰色蜡烛'],
		['light_gray_concrete', '淡灰色混凝土'],
		['light_gray_concrete_powder', '淡灰色混凝土粉末'],
		['light_gray_glazed_terracotta', '淡灰色带釉陶瓦'],
		['light_gray_shulker_box', '淡灰色潜影盒'],
		['light_gray_stained_glass', '淡灰色染色玻璃'],
		['light_gray_stained_glass_pane', '淡灰色染色玻璃板'],
		['light_gray_terracotta', '淡灰色陶瓦'],
		['light_gray_wool', '淡灰色羊毛'],
		['lightning_rod', '避雷针'],
		['lilac', '丁香'],
		['lily_of_the_valley', '铃兰'],
		['lily_pad', '睡莲'],
		['lime_bed', '黄绿色床'],
		['lime_candle', '黄绿色蜡烛'],
		['lime_concrete', '黄绿色混凝土'],
		['lime_concrete_powder', '黄绿色混凝土粉末'],
		['lime_glazed_terracotta', '黄绿色带釉陶瓦'],
		['lime_shulker_box', '黄绿色潜影盒'],
		['lime_stained_glass', '黄绿色染色玻璃'],
		['lime_stained_glass_pane', '黄绿色染色玻璃板'],
		['lime_terracotta', '黄绿色陶瓦'],
		['lime_wool', '黄绿色羊毛'],
		['lodestone', '磁石'],
		['loom', '织布机'],
		['magenta_bed', '品红色床'],
		['magenta_candle', '品红色蜡烛'],
		['magenta_concrete', '品红色混凝土'],
		['magenta_concrete_powder', '品红色混凝土粉末'],
		['magenta_glazed_terracotta', '品红色带釉陶瓦'],
		['magenta_shulker_box', '品红色潜影盒'],
		['magenta_stained_glass', '品红色染色玻璃'],
		['magenta_stained_glass_pane', '品红色染色玻璃板'],
		['magenta_terracotta', '品红色陶瓦'],
		['magenta_wool', '品红色羊毛'],
		['magma_block', '岩浆块'],
		['mangrove_door', '红树木门'],
		['mangrove_hanging_sign', '悬挂式红树木告示牌'],
		['mangrove_leaves', '红树树叶'],
		['mangrove_log', '红树原木'],
		['mangrove_planks', '红树木板'],
		['mangrove_propagule', '红树胎生苗'],
		['mangrove_roots', '红树根'],
		['mangrove_shelf', '红树木展示架'],
		['mangrove_sign', '红树木告示牌'],
		['mangrove_trapdoor', '红树木活板门'],
		['medium_amethyst_bud', '中型紫晶芽'],
		['melon', '西瓜'],
		['melon_stem', '西瓜茎'],
		['moss_block', '苔藓块'],
		['mossy_cobblestone', '苔石'],
		['mossy_stone_bricks', '苔石砖'],
		['mud', '泥巴'],
		['mud_bricks', '泥砖'],
		['muddy_mangrove_roots', '沾泥的红树根'],
		['mushroom_stem', '蘑菇柄'],
		['mycelium', '菌丝体'],
		['nether_bricks', '下界砖块'],
		['nether_gold_ore', '下界金矿石'],
		['nether_portal', '下界传送门'],
		['nether_quartz_ore', '下界石英矿石'],
		['nether_sprouts', '下界苗'],
		['nether_wart', '下界疣'],
		['nether_wart_block', '下界疣块'],
		['netherite_block', '下界合金块'],
		['netherrack', '下界岩'],
		['note_block', '音符盒'],
		['oak_door', '橡木门'],
		['oak_hanging_sign', '悬挂式橡木告示牌'],
		['oak_leaves', '橡树树叶'],
		['oak_log', '橡木原木'],
		['oak_planks', '橡木木板'],
		['oak_sapling', '橡树树苗'],
		['oak_shelf', '橡木展示架'],
		['oak_sign', '橡木告示牌'],
		['oak_trapdoor', '橡木活板门'],
		['observer', '侦测器'],
		['obsidian', '黑曜石'],
		['ochre_froglight', '赭黄蛙明灯'],
		['open_eyeblossom', '张开的眼眸花'],
		['orange_bed', '橙色床'],
		['orange_candle', '橙色蜡烛'],
		['orange_concrete', '橙色混凝土'],
		['orange_concrete_powder', '橙色混凝土粉末'],
		['orange_glazed_terracotta', '橙色带釉陶瓦'],
		['orange_poplar_leaves', '橙色杨树树叶'],
		['orange_shulker_box', '橙色潜影盒'],
		['orange_stained_glass', '橙色染色玻璃'],
		['orange_stained_glass_pane', '橙色染色玻璃板'],
		['orange_terracotta', '橙色陶瓦'],
		['orange_tulip', '橙色郁金香'],
		['orange_wool', '橙色羊毛'],
		['oxeye_daisy', '滨菊'],
		['oxidized_chiseled_copper', '氧化的雕纹铜块'],
		['oxidized_copper', '氧化的铜块'],
		['oxidized_copper_bars', '氧化的铜栏杆'],
		['oxidized_copper_bulb', '氧化的铜灯'],
		['oxidized_copper_chain', '氧化的铜链'],
		['oxidized_copper_door', '氧化的铜门'],
		['oxidized_copper_grate', '氧化的铜格栅'],
		['oxidized_copper_lantern', '氧化的铜灯笼'],
		['oxidized_copper_trapdoor', '氧化的铜活板门'],
		['oxidized_cut_copper', '氧化的切制铜块'],
		['oxidized_lightning_rod', '氧化的避雷针'],
		['packed_ice', '浮冰'],
		['packed_mud', '泥坯'],
		['pale_hanging_moss', '苍白垂须'],
		['pale_moss_block', '苍白苔藓块'],
		['pale_moss_carpet', '苍白覆地苔藓'],
		['pale_oak_door', '苍白橡木门'],
		['pale_oak_hanging_sign', '悬挂式苍白橡木告示牌'],
		['pale_oak_leaves', '苍白橡树树叶'],
		['pale_oak_log', '苍白橡木原木'],
		['pale_oak_planks', '苍白橡木木板'],
		['pale_oak_sapling', '苍白橡树树苗'],
		['pale_oak_shelf', '苍白橡木展示架'],
		['pale_oak_sign', '苍白橡木告示牌'],
		['pale_oak_trapdoor', '苍白橡木活板门'],
		['pearlescent_froglight', '珠光蛙明灯'],
		['peony', '牡丹'],
		['pink_bed', '粉红色床'],
		['pink_candle', '粉红色蜡烛'],
		['pink_concrete', '粉红色混凝土'],
		['pink_concrete_powder', '粉红色混凝土粉末'],
		['pink_glazed_terracotta', '粉红色带釉陶瓦'],
		['pink_petals', '粉红色花簇'],
		['pink_shulker_box', '粉红色潜影盒'],
		['pink_stained_glass', '粉红色染色玻璃'],
		['pink_stained_glass_pane', '粉红色染色玻璃板'],
		['pink_terracotta', '粉红色陶瓦'],
		['pink_tulip', '粉红色郁金香'],
		['pink_wool', '粉红色羊毛'],
		['piston', '活塞'],
		['pitcher_crop', '瓶子草植株'],
		['podzol', '灰化土'],
		['pointed_dripstone', '滴水石锥'],
		['polished_andesite', '磨制安山岩'],
		['polished_basalt', '磨制玄武岩'],
		['polished_blackstone', '磨制黑石'],
		['polished_blackstone_bricks', '磨制黑石砖'],
		['polished_cinnabar', '磨制朱砂'],
		['polished_deepslate', '磨制深板岩'],
		['polished_diorite', '磨制闪长岩'],
		['polished_granite', '磨制花岗岩'],
		['polished_sulfur', '磨制硫黄'],
		['polished_tuff', '磨制凝灰岩'],
		['poplar_door', '杨木门'],
		['poplar_hanging_sign', '悬挂式杨木告示牌'],
		['poplar_log', '杨木原木'],
		['poplar_planks', '杨木木板'],
		['poplar_sapling', '杨树树苗'],
		['poplar_shelf', '杨木展示架'],
		['poplar_sign', '杨木告示牌'],
		['poplar_trapdoor', '杨木活板门'],
		['poppy', '虞美人'],
		['potatoes', '马铃薯'],
		['potent_sulfur', '烈性硫黄'],
		['potted_azalea_bush', '杜鹃花丛盆栽'],
		['potted_crimson_roots', '绯红菌索盆栽'],
		['potted_flowering_azalea_bush', '盛开的杜鹃花丛盆栽'],
		['potted_warped_roots', '诡异菌索盆栽'],
		['powder_snow', '细雪'],
		['powered_rail', '动力铁轨'],
		['prismarine', '海晶石'],
		['prismarine_bricks', '海晶石砖'],
		['pumpkin', '南瓜'],
		['pumpkin_stem', '南瓜茎'],
		['purple_bed', '紫色床'],
		['purple_candle', '紫色蜡烛'],
		['purple_concrete', '紫色混凝土'],
		['purple_concrete_powder', '紫色混凝土粉末'],
		['purple_glazed_terracotta', '紫色带釉陶瓦'],
		['purple_shulker_box', '紫色潜影盒'],
		['purple_stained_glass', '紫色染色玻璃'],
		['purple_stained_glass_pane', '紫色染色玻璃板'],
		['purple_terracotta', '紫色陶瓦'],
		['purple_wool', '紫色羊毛'],
		['purpur_block', '紫珀块'],
		['purpur_pillar', '紫珀柱'],
		['quartz_block', '石英块'],
		['quartz_bricks', '石英砖'],
		['quartz_pillar', '石英柱'],
		['rail', '铁轨'],
		['raw_copper_block', '粗铜块'],
		['raw_gold_block', '粗金块'],
		['raw_iron_block', '粗铁块'],
		['red_bed', '红色床'],
		['red_candle', '红色蜡烛'],
		['red_concrete', '红色混凝土'],
		['red_concrete_powder', '红色混凝土粉末'],
		['red_glazed_terracotta', '红色带釉陶瓦'],
		['red_mushroom', '红色蘑菇'],
		['red_mushroom_block', '红色蘑菇方块'],
		['red_nether_bricks', '红色下界砖块'],
		['red_poplar_leaves', '红色杨树树叶'],
		['red_sand', '红沙'],
		['red_sandstone', '红砂岩'],
		['red_shrub', '红灌木'],
		['red_shulker_box', '红色潜影盒'],
		['red_stained_glass', '红色染色玻璃'],
		['red_stained_glass_pane', '红色染色玻璃板'],
		['red_terracotta', '红色陶瓦'],
		['red_tulip', '红色郁金香'],
		['red_wool', '红色羊毛'],
		['redstone_block', '红石块'],
		['redstone_lamp', '红石灯'],
		['redstone_ore', '红石矿石'],
		['redstone_torch', '红石火把'],
		['redstone_wire', '红石线'],
		['reinforced_deepslate', '强化深板岩'],
		['repeater', '红石中继器'],
		['repeating_command_block', '循环型命令方块'],
		['resin_block', '树脂块'],
		['resin_bricks', '树脂砖块'],
		['resin_clump', '树脂团'],
		['respawn_anchor', '重生锚'],
		['rooted_dirt', '缠根泥土'],
		['rose_bush', '玫瑰丛'],
		['sand', '沙子'],
		['sandstone', '砂岩'],
		['scaffolding', '脚手架'],
		['sculk', '幽匿块'],
		['sculk_catalyst', '幽匿催发体'],
		['sculk_sensor', '幽匿感测体'],
		['sculk_shrieker', '幽匿尖啸体'],
		['sculk_vein', '幽匿脉络'],
		['sea_lantern', '海晶灯'],
		['sea_pickle', '海泡菜'],
		['seagrass', '海草'],
		['shelf_mushroom', '层孔菇'],
		['short_dry_grass', '矮枯草丛'],
		['short_grass', '矮草丛'],
		['shroomlight', '菌光体'],
		['shulker_box', '潜影盒'],
		['slime_block', '黏液块'],
		['small_amethyst_bud', '小型紫晶芽'],
		['small_dripleaf', '小型垂滴叶'],
		['smithing_table', '锻造台'],
		['smoker', '烟熏炉'],
		['smooth_basalt', '平滑玄武岩'],
		['smooth_stone', '平滑石头'],
		['smooth_stone_slab', '平滑石头台阶'],
		['sniffer_egg', '嗅探兽蛋'],
		['snow', '雪'],
		['soul_campfire', '灵魂营火'],
		['soul_fire', '灵魂火'],
		['soul_lantern', '灵魂灯笼'],
		['soul_sand', '灵魂沙'],
		['soul_soil', '灵魂土'],
		['soul_torch', '灵魂火把'],
		['spawner', '刷怪笼'],
		['sponge', '海绵'],
		['spore_blossom', '孢子花'],
		['spruce_door', '云杉木门'],
		['spruce_hanging_sign', '悬挂式云杉木告示牌'],
		['spruce_leaves', '云杉树叶'],
		['spruce_log', '云杉原木'],
		['spruce_planks', '云杉木板'],
		['spruce_sapling', '云杉树苗'],
		['spruce_shelf', '云杉木展示架'],
		['spruce_sign', '云杉木告示牌'],
		['spruce_trapdoor', '云杉木活板门'],
		['stone', '石头'],
		['stone_bricks', '石砖'],
		['stonecutter', '切石机'],
		['straw_bed', '麦秆床'],
		['stripped_acacia_log', '去皮金合欢原木'],
		['stripped_bamboo_block', '去皮竹块'],
		['stripped_birch_log', '去皮白桦原木'],
		['stripped_cherry_log', '去皮樱花原木'],
		['stripped_crimson_stem', '去皮绯红菌柄'],
		['stripped_dark_oak_log', '去皮深色橡木原木'],
		['stripped_jungle_log', '去皮丛林原木'],
		['stripped_mangrove_log', '去皮红树原木'],
		['stripped_oak_log', '去皮橡木原木'],
		['stripped_pale_oak_log', '去皮苍白橡木原木'],
		['stripped_poplar_log', '去皮杨木原木'],
		['stripped_spruce_log', '去皮云杉原木'],
		['stripped_warped_stem', '去皮诡异菌柄'],
		['structure_block', '结构方块'],
		['sugar_cane', '甘蔗'],
		['sulfur', '硫黄'],
		['sulfur_bricks', '硫黄砖'],
		['sulfur_spike', '硫黄尖锥'],
		['sunflower', '向日葵'],
		['suspicious_gravel', '可疑的沙砾'],
		['suspicious_sand', '可疑的沙子'],
		['sweet_berry_bush', '甜浆果丛'],
		['tall_dry_grass', '高枯草丛'],
		['tall_grass', '高草丛'],
		['tall_seagrass', '高海草'],
		['target', '标靶'],
		['terracotta', '陶瓦'],
		['test_block', '测试方块'],
		['test_instance_block', '测试实例方块'],
		['tinted_glass', '遮光玻璃'],
		['tnt', 'TNT'],
		['torch', '火把'],
		['torchflower', '火把花'],
		['torchflower_crop', '火把花植株'],
		['trial_spawner', '试炼刷怪笼'],
		['tripwire', '绊线'],
		['tripwire_hook', '绊线钩'],
		['tube_coral', '管珊瑚'],
		['tube_coral_block', '管珊瑚块'],
		['tube_coral_fan', '管珊瑚扇'],
		['tuff', '凝灰岩'],
		['tuff_bricks', '凝灰岩砖'],
		['turtle_egg', '海龟蛋'],
		['twisting_vines', '缠怨藤'],
		['twisting_vines_plant', '缠怨藤植株'],
		['vault', '宝库'],
		['verdant_froglight', '青翠蛙明灯'],
		['vine', '藤蔓'],
		['warped_door', '诡异木门'],
		['warped_fungus', '诡异菌'],
		['warped_hanging_sign', '悬挂式诡异木告示牌'],
		['warped_nylium', '诡异菌岩'],
		['warped_planks', '诡异木板'],
		['warped_roots', '诡异菌索'],
		['warped_shelf', '诡异木展示架'],
		['warped_sign', '诡异木告示牌'],
		['warped_stem', '诡异菌柄'],
		['warped_trapdoor', '诡异木活板门'],
		['warped_wart_block', '诡异疣块'],
		['water', '水'],
		['weathered_chiseled_copper', '锈蚀的雕纹铜块'],
		['weathered_copper', '锈蚀的铜块'],
		['weathered_copper_bars', '锈蚀的铜栏杆'],
		['weathered_copper_bulb', '锈蚀的铜灯'],
		['weathered_copper_chain', '锈蚀的铜链'],
		['weathered_copper_door', '锈蚀的铜门'],
		['weathered_copper_grate', '锈蚀的铜格栅'],
		['weathered_copper_lantern', '锈蚀的铜灯笼'],
		['weathered_copper_trapdoor', '锈蚀的铜活板门'],
		['weathered_cut_copper', '锈蚀的切制铜块'],
		['weathered_lightning_rod', '锈蚀的避雷针'],
		['weeping_vines', '垂泪藤'],
		['weeping_vines_plant', '垂泪藤植株'],
		['wet_sponge', '湿海绵'],
		['wheat', '小麦植株'],
		['white_bed', '白色床'],
		['white_candle', '白色蜡烛'],
		['white_concrete', '白色混凝土'],
		['white_concrete_powder', '白色混凝土粉末'],
		['white_glazed_terracotta', '白色带釉陶瓦'],
		['white_shulker_box', '白色潜影盒'],
		['white_stained_glass', '白色染色玻璃'],
		['white_stained_glass_pane', '白色染色玻璃板'],
		['white_terracotta', '白色陶瓦'],
		['white_tulip', '白色郁金香'],
		['white_wool', '白色羊毛'],
		['wildflowers', '野花簇'],
		['wither_rose', '凋灵玫瑰'],
		['yellow_bed', '黄色床'],
		['yellow_candle', '黄色蜡烛'],
		['yellow_concrete', '黄色混凝土'],
		['yellow_concrete_powder', '黄色混凝土粉末'],
		['yellow_glazed_terracotta', '黄色带釉陶瓦'],
		['yellow_poplar_leaves', '黄色杨树树叶'],
		['yellow_shulker_box', '黄色潜影盒'],
		['yellow_stained_glass', '黄色染色玻璃'],
		['yellow_stained_glass_pane', '黄色染色玻璃板'],
		['yellow_terracotta', '黄色陶瓦'],
		['yellow_wool', '黄色羊毛']
	];
	var BLOCK_IDS = BLOCK_ID_DEFS.map(function (d) { return { value: d[0], label: d[1] + ' (' + d[0] + ')' }; });

	/* 方块 ID → 中文名（卡片上显示「已连接的方块ID」时用） */
	var BLOCK_NAME_OF = {};
	BLOCK_ID_DEFS.forEach(function (d) { BLOCK_NAME_OF[d[0]] = d[1]; });

	/* 「指定破坏」/「指定放置」共用的字段：blocks ← 多个「方块ID」组件（值是一个方块 ID 列表） */
	function BLOCKS_FIELD(title) {
		return {
			key: 'blocks', label: '指定方块', itemLabel: '方块', kind: 'childrenList', childType: 'block_id',
			default: [], hint: '该属性需要连接方块id组件', title: title
		};
	}

	/* 「自定义名称」/「默认名称」/「物品介绍」共用的字段：name ← 多个「文本」组件（值是一个文本组件列表） */
	function NAME_FIELD(title, label, itemLabel) {
		return {
			key: 'name', label: label || '名称', itemLabel: itemLabel || '文本', kind: 'childrenList', childType: 'text',
			default: [], hint: '该属性需要连接文本组件', title: title
		};
	}

	/* 老式写死的组件（不在 COMPONENT_SCHEMAS 里）的默认属性：新建组件和导入组件共用 */
	var HAND_DEFAULT_PROPS = {
		/* effectType 对应生成代码里的 type 字段；effectId 对应 id 字段 */
		food: { can_always_eat: false, nutrition: 1, saturation: 1 },
		consumable: { animation: 'eat', consume_seconds: 1.6, has_consume_particles: true, sound: 'entity.generic.eat' },
		effect: { effectType: 'apply_effects', sound: 'entity.generic.eat', diameter: 16, directional_particles: true },
		status_effect: { ambient: true, amplifier: 0, duration: 100, show_icon: true, show_particles: true, effectId: 'speed' },
		/* 工具 / 自定义数据的默认值（卡片与代码单独生成） */
		tool: {
			default_mining_speed: 1, damage_per_block: 1, can_destroy_blocks_in_creative: true,
			rules: [{ blocks: '#minecraft:mineable/pickaxe', speed: 4, correct_for_drops: true }]
		},
		custom_data: { data: '{}' }
	};

	/* 1.21.11 全部唱片（jukebox_song）ID，数据来自官方资源目录 */
	var JUKEBOX_SONGS = [
		'minecraft:11', 'minecraft:13', 'minecraft:5', 'minecraft:blocks', 'minecraft:cat',
		'minecraft:chirp', 'minecraft:creator', 'minecraft:creator_music_box', 'minecraft:far',
		'minecraft:lava_chicken', 'minecraft:mall', 'minecraft:mellohi', 'minecraft:otherside',
		'minecraft:pigstep', 'minecraft:precipice', 'minecraft:relic', 'minecraft:stal',
		'minecraft:strad', 'minecraft:tears', 'minecraft:wait', 'minecraft:ward'
	].map(function (id) {
		return { value: id, label: id.replace(/^minecraft:/, '') };
	});

	/* 1.21.11 全部伤害类型（damage_type）ID */
	var DAMAGE_TYPES = [
		{ id: 'arrow', cn: '箭' },
		{ id: 'bad_respawn_point', cn: '糟糕的复活点' },
		{ id: 'cactus', cn: '仙人掌' },
		{ id: 'campfire', cn: '营火' },
		{ id: 'cramming', cn: '拥挤' },
		{ id: 'dragon_breath', cn: '龙息' },
		{ id: 'drown', cn: '溺水' },
		{ id: 'dry_out', cn: '干燥' },
		{ id: 'ender_pearl', cn: '末影珍珠' },
		{ id: 'explosion', cn: '爆炸' },
		{ id: 'fall', cn: '摔落' },
		{ id: 'falling_anvil', cn: '下落的铁砧' },
		{ id: 'falling_block', cn: '下落的方块' },
		{ id: 'falling_stalactite', cn: '下落的钟乳石' },
		{ id: 'fireball', cn: '火球' },
		{ id: 'fireworks', cn: '烟花' },
		{ id: 'fly_into_wall', cn: '撞墙' },
		{ id: 'freeze', cn: '冰冻' },
		{ id: 'generic', cn: '通用' },
		{ id: 'generic_kill', cn: '通用击杀' },
		{ id: 'hot_floor', cn: '热地板' },
		{ id: 'in_fire', cn: '着火' },
		{ id: 'in_wall', cn: '墙内窒息' },
		{ id: 'indirect_magic', cn: '间接魔法' },
		{ id: 'lava', cn: '岩浆' },
		{ id: 'lightning_bolt', cn: '闪电' },
		{ id: 'mace_smash', cn: '重锤猛击' },
		{ id: 'magic', cn: '魔法' },
		{ id: 'mob_attack', cn: '生物攻击' },
		{ id: 'mob_attack_no_aggro', cn: '生物攻击（不激怒）' },
		{ id: 'mob_projectile', cn: '生物弹射物' },
		{ id: 'on_fire', cn: '燃烧' },
		{ id: 'out_of_world', cn: '世界外' },
		{ id: 'outside_border', cn: '边界外' },
		{ id: 'player_attack', cn: '玩家攻击' },
		{ id: 'player_explosion', cn: '玩家爆炸' },
		{ id: 'sonic_boom', cn: '音爆' },
		{ id: 'spear', cn: '矛' },
		{ id: 'spit', cn: '唾沫' },
		{ id: 'stalagmite', cn: '石笋' },
		{ id: 'starve', cn: '饥饿' },
		{ id: 'sting', cn: '蛰刺' },
		{ id: 'sweet_berry_bush', cn: '甜浆果丛' },
		{ id: 'thorns', cn: '荆棘' },
		{ id: 'thrown', cn: '投掷物' },
		{ id: 'trident', cn: '三叉戟' },
		{ id: 'unattributed_fireball', cn: '无主火球' },
		{ id: 'wind_charge', cn: '风弹' },
		{ id: 'wither', cn: '凋零' },
		{ id: 'wither_skull', cn: '凋灵之首' }
	].map(function (d) {
		return { value: 'minecraft:' + d.id, label: d.cn + ' (' + d.id + ')' };
	});

	var COMPONENT_SCHEMAS = [
		{
			type: 'attack_animation', title: '攻击动画', label: '攻击动画',
			color: '#c0504d', icon: 'img/c_attack_animation.png',
			fields: [
				{ key: 'anim_type', out: 'type', label: '动画类型', kind: 'select', valueType: 'string', default: 'whack',
					title: 'type：摇摆动画类型。none=切换物品时的动画、whack=默认攻击动画、stab=矛的戳刺动画',
					options: [
						{ value: 'none', label: '无动作 (none)' },
						{ value: 'whack', label: '挥击 (whack)' },
						{ value: 'stab', label: '戳刺 (stab)' }
					] },
				{ key: 'duration', label: '播放刻数', kind: 'int', min: 0, default: 6,
					title: 'duration：动画播放的周期刻数（不小于 0，默认 6）' }
			]
		},
		{
			type: 'attack_range', title: '攻击距离', label: '攻击距离',
			color: '#4d7ea8', icon: 'img/c_attack_range.png',
			fields: [
				{ key: 'min_reach', label: '最小距离', kind: 'float', min: 0, max: 64, default: 0,
					title: 'min_reach：攻击者到目标的最小有效距离（0~64，默认 0）' },
				{ key: 'max_reach', label: '最大距离', kind: 'float', min: 0, max: 64, default: 3,
					title: 'max_reach：攻击者到目标的最大有效距离（0~64，默认 3）' },
				{ key: 'min_creative_reach', label: '创造最小距离', kind: 'float', min: 0, max: 64, default: 0,
					title: 'min_creative_reach：创造模式玩家的最小有效距离（0~64，默认 0）' },
				{ key: 'max_creative_reach', label: '创造最大距离', kind: 'float', min: 0, max: 64, default: 5,
					title: 'max_creative_reach：创造模式玩家的最大有效距离（0~64，默认 5）' },
				{ key: 'hitbox_margin', label: '判定箱扩展', kind: 'float', min: 0, max: 1, default: 0.3,
					title: 'hitbox_margin：攻击判定箱向外扩展的距离（0~1，默认 0.3）' },
				{ key: 'mob_factor', label: '生物倍率', kind: 'float', min: 0, max: 2, default: 1,
					title: 'mob_factor：非玩家生物最小/最大有效距离的缩放乘数（0~2，默认 1.0）' }
			]
		},
		{
			type: 'attribute_modifiers', title: '属性修饰符', label: '属性修饰',
			color: '#7f8c3a', icon: 'img/c_attribute_modifiers.png', wrap: 'list',
			fields: [
				{ key: 'attr_type', out: 'type', label: '属性ID', kind: 'select', valueType: 'string', default: 'max_health',
					title: 'type：要修饰的属性 ID（命名空间ID，Java版属性）', options: ATTRIBUTES },
				{ key: 'mod_id', out: 'id', label: '修饰符ID', kind: 'string', default: 'example:modifier',
					title: 'id：当前属性修饰符的 ID（命名空间ID）' },
				{ key: 'amount', label: '数值', kind: 'float', default: 1,
					title: 'amount：修饰符调整基础值的数值' },
				{ key: 'operation', label: '运算方法', kind: 'select', valueType: 'string', default: 'add_value',
					title: 'operation：修饰符对属性基础值的运算方法（Op0/Op1/Op2）',
					options: [
						{ value: 'add_value', label: 'add_value' },
						{ value: 'add_multiplied_base', label: 'add_multiplied_base' },
						{ value: 'add_multiplied_total', label: 'add_multiplied_total' }
					] },
				{ key: 'slot', label: '有效槽位', kind: 'select', valueType: 'string', default: 'any',
					title: 'slot：修饰符生效的装备槽位组（默认 any）',
					options: [
						{ value: 'any', label: 'any' },
						{ value: 'hand', label: 'hand' },
						{ value: 'armor', label: 'armor' },
						{ value: 'mainhand', label: 'mainhand' },
						{ value: 'offhand', label: 'offhand' },
						{ value: 'head', label: 'head' },
						{ value: 'chest', label: 'chest' },
						{ value: 'legs', label: 'legs' },
						{ value: 'feet', label: 'feet' },
						{ value: 'body', label: 'body' }
					] },
				{ key: 'display.type', label: '显示方式', kind: 'select', valueType: 'string', default: 'default',
					title: 'display.type：属性修饰符在提示框的显示方式（default/hidden/override）',
					options: [
						{ value: 'default', label: 'default' },
						{ value: 'hidden', label: 'hidden' },
						{ value: 'override', label: 'override' }
					] },
				{ key: 'display.value', label: '显示值', kind: 'union', default: 'string',
					showIf: { 'display.type': 'override' },
					title: 'display.value：显示方式为 override 时替换的文本（文本组件）',
					types: [
						{ value: 'string', label: '字符串', editor: { kind: 'string', default: '' } },
						{ value: 'compound', label: '复合', editor: { kind: 'empty', valueKind: 'compound' } },
						{ value: 'list', label: '列表', editor: { kind: 'empty', valueKind: 'list' } }
					] }
			]
		},
		{
			type: 'banner_patterns', title: '旗帜图案', label: '旗帜图案',
			color: '#b5651d', icon: 'img/c_banner_patterns.png', wrap: 'list', multi: true,
			fields: [
				{ key: 'color', label: '图案颜色', kind: 'select', valueType: 'string', default: 'white',
					title: 'color：这一层图案的颜色（染料颜色）', options: DYE_COLORS },
				{ key: 'pattern', label: '图案样式', kind: 'union', default: 'string',
					title: 'pattern：旗帜图案的 ID，或旗帜图案的内联格式',
					types: [
						{ value: 'string', label: '图案ID', editor: { kind: 'select', valueType: 'string', default: 'base', options: BANNER_PATTERNS } },
						{ value: 'compound', label: '内联格式', editor: { kind: 'empty', valueKind: 'compound' } }
					] }
			]
		},
		{
			type: 'base_color', title: '盾牌底色', label: '盾牌底色',
			color: '#b53fa0', icon: 'img/c_base_color.png', scalar: true,
			fields: [
				{ key: 'value', label: '底色', kind: 'select', valueType: 'string', default: 'white',
					title: 'minecraft:base_color：盾牌的基础颜色（染料颜色）', options: DYE_COLORS }
			]
		},
		{
			type: 'bees', title: '蜜蜂', label: '蜜蜂',
			color: '#c9a227', icon: 'img/c_bees.png', wrap: 'list',
			fields: [
				{ key: 'entity_data', label: '实体数据', kind: 'children', childType: 'generic_entity',
					title: 'entity_data：蜜蜂的部分实体数据，由「通用实体」组件提供（最多连接一个）' },
				{ key: 'min_ticks_in_hive', label: '最短滞留', kind: 'int', min: 0, default: 0,
					title: 'min_ticks_in_hive：蜜蜂会在巢内滞留的最短时间（必填）' },
				{ key: 'ticks_in_hive', label: '已滞留', kind: 'int', min: 0, default: 0,
					title: 'ticks_in_hive：蜜蜂在巢内已滞留的时间（必填）' }
			]
		},
		{
			type: 'block_entity_data', title: '方块实体数据', label: '方块实体',
			color: '#6b7b8c', icon: 'img/c_block_entity_data.png',
			fields: [
				{ key: 'be_id', out: 'id', label: '方块实体ID', kind: 'select', valueType: 'string', default: 'chest',
					title: 'id：方块实体的命名空间ID（必填），取自「方块实体数据格式」的方块实体数据列表', options: BLOCK_ENTITY_IDS },
				{ key: '_nbt', label: '其他数据', kind: 'empty', omit: true,
					title: '与该方块对应的方块实体数据标签（见方块实体数据格式，暂未实现）' }
			]
		},
		{
			type: 'block_state', title: '方块状态', label: '方块状态',
			color: '#8c5a7d', icon: 'img/c_block_state.png', dynamicKey: 'property',
			fields: [
				{ key: 'property', label: '方块属性', kind: 'select', valueType: 'string', default: 'facing', grouped: true,
					title: '方块状态属性名（取自「方块状态」- 方块状态列表 Java版 的方块属性一栏）', options: BLOCK_STATE_PROP_OPTIONS },
				{ key: 'value', label: '属性值', kind: 'select', valueType: 'string', default: 'north', dynamic: 'property',
					title: '该方块属性对应的接受值，选项会随上面的属性名变化' }
			]
		},
		{
			type: 'generic_entity', title: '通用实体', label: '通用实体',
			color: '#5f8a4a', icon: 'img/c_generic_entity.png',
			repeatable: true, child: true,
			fields: [
				{ key: 'entity_id', out: 'id', label: '实体类型ID', kind: 'select', valueType: 'string', default: 'bee', grouped: true,
					title: 'id：实体类型（命名空间ID），取自「实体数据格式」的生物 / 弹射物 / 交通工具 / 其他实体表格', options: ENTITY_TYPES },
				{ key: 'Air', label: '空气值', kind: 'int', default: 300,
					title: 'Air：当前实体所剩的空气值（默认 300）' },
				{ key: 'CustomName', label: '自定义名称', itemLabel: '文本', kind: 'childrenList', childType: 'text',
					default: [], hint: '该属性需要连接文本组件',
					title: 'CustomName：实体的自定义名称，值是一个文本组件列表，由连到本组件的「文本」组件提供，可以连接多个' },
				{ key: 'CustomNameVisible', label: '名称可见', kind: 'bool', default: false,
					title: 'CustomNameVisible：是否一直渲染名称（默认 false）' },
				{ key: 'fall_distance', label: '摔落距离', kind: 'float', default: 0,
					title: 'fall_distance：实体已经摔落的距离（默认 0）' },
				{ key: 'Fire', label: '着火时间', kind: 'int', default: 0,
					title: 'Fire：距离火熄灭剩余的时间（默认 0）' },
				{ key: 'Glowing', label: '发光轮廓', kind: 'bool', default: false,
					title: 'Glowing：实体是否有发光的轮廓线（默认 false）' },
				{ key: 'HasVisualFire', label: '视觉着火', kind: 'bool', default: false,
					title: 'HasVisualFire：是否视觉上正在着火（默认 false）' },
				{ key: 'Invulnerable', label: '免疫伤害', kind: 'bool', default: false,
					title: 'Invulnerable：是否永久抵抗绝大多数伤害（默认 false）' },
				{ key: 'invulnerable_time', label: '免疫剩余', kind: 'int', default: 0,
					title: 'invulnerable_time：抵抗伤害的剩余刻数（默认 0）' },
				{ key: 'Motion', label: '速度', kind: 'numbers', default: [0, 0, 0],
					title: 'Motion：当前实体的速度（三个双精度浮点数，分别对应 X/Y/Z 轴，每个分量限制在 -10~10）',
					items: [
						{ label: 'X轴', default: 0, min: -10, max: 10, title: 'X轴速度分量（-10~10）' },
						{ label: 'Y轴', default: 0, min: -10, max: 10, title: 'Y轴速度分量（-10~10）' },
						{ label: 'Z轴', default: 0, min: -10, max: 10, title: 'Z轴速度分量（-10~10）' }
					] },
				{ key: 'NoGravity', label: '不受重力', kind: 'bool', default: false,
					title: 'NoGravity：是否不受重力影响（默认 false）' },
				{ key: 'OnGround', label: '接触地面', kind: 'bool', default: false,
					title: 'OnGround：是否正在接触地面（默认 false）' },
				{ key: 'Passengers', label: '骑乘实体', itemLabel: '乘客', kind: 'selectList', default: [], itemDefault: 'bee',
					grouped: true, hint: '（空列表）', options: ENTITY_TYPES,
					title: 'Passengers：正在骑乘当前实体的实体，可添加多个；每个乘客输出的数据是 {id:"实体类型"}' },
				{ key: 'PortalCooldown', label: '传送门冷却', kind: 'int', default: 0,
					title: 'PortalCooldown：下界传送门传送的冷却刻数（默认 0）' },
				{ key: 'Pos', label: '坐标', kind: 'numbers', default: [0, 0, 0],
					title: 'Pos：当前实体的坐标（三个双精度浮点数，分别对应 X/Y/Z 轴）',
					items: [
						{ label: 'X轴', default: 0, title: 'X 轴坐标' },
						{ label: 'Y轴', default: 0, title: 'Y 轴坐标' },
						{ label: 'Z轴', default: 0, title: 'Z 轴坐标' }
					] },
				{ key: 'Rotation', label: '朝向角度', kind: 'numbers', suffix: 'f', default: [0, 0],
					title: 'Rotation：实体的旋转角度（两个浮点数）。偏转角=以Y轴为中心相对正南方的角度；俯仰角=与水平面的夹角，范围 -90~90',
					items: [
						{ label: '偏转角', default: 0, title: '偏转角（yaw）：以Y轴为中心，与正南方顺时针方向的夹角' },
						{ label: '俯仰角', default: 0, min: -90, max: 90, title: '俯仰角（pitch）：与水平面的夹角，正值朝下、负值朝上，范围 -90~90' }
					] },
				{ key: 'Silent', label: '静音', kind: 'bool', default: false,
					title: 'Silent：实体是否不会发出任何声音（默认 false）' },
				{ key: 'Tags', label: '记分板标签', itemLabel: '标签', kind: 'strings', default: [], hint: '（空列表）',
					title: 'Tags：实体的自定义记分板标签，可以添加多个字符串（空的标签不会输出）' },
				{ key: 'TicksFrozen', label: '冷冻时间', kind: 'int', default: 0,
					title: 'TicksFrozen：实体的冷冻时间（默认 0）' },
				{ key: 'UUID', label: 'UUID', kind: 'empty', omit: true,
					title: 'UUID：实体的 UUID（4 个 int，暂未实现）' }
			]
		},
		{
			type: 'block_id', title: '方块ID', label: '方块ID',
			color: '#2f7fa0', icon: 'img/c_block_id.png',
			repeatable: true, bare: true, child: true,
			fields: [
				{ key: 'block_name', label: '方块名称', kind: 'select', valueType: 'string', default: 'stone',
					title: '方块名称：方块的命名空间ID（本项目一律用裸 ID，不带 minecraft: 前缀）', options: BLOCK_IDS }
			]
		},
		{
			type: 'can_break', title: '指定破坏', label: '指定破坏',
			color: '#8f3a2e', icon: 'img/c_can_break.png',
			fields: [BLOCKS_FIELD('blocks：允许破坏的方块的方块谓词，值是一个方块 ID 列表，由连到本组件的「方块ID」组件提供，可以连接多个')]
		},
		{
			type: 'can_place_on', title: '指定放置', label: '指定放置',
			color: '#2e6a4a', icon: 'img/c_can_place_on.png',
			fields: [BLOCKS_FIELD('blocks：允许放置在该方块上的方块谓词，值是一个方块 ID 列表，由连到本组件的「方块ID」组件提供，可以连接多个')]
		},
		{
			/* 组件值本身就是子文本组成的数组（scalar + childrenList）→ custom_name=[{text:...},{text:...}] */
			type: 'custom_name', title: '自定义名称', label: '自定义名称',
			color: '#8a6a1f', icon: 'img/c_custom_name.png',
			scalar: true,
			fields: [NAME_FIELD('custom_name：物品的自定义名称，值是一个文本组件列表，由连到本组件的「文本」组件提供，可以连接多个')]
		},
		{
			/* 没有属性的组件：fields 为空 → entryNode 得到空复合 → unbreakable={} */
			type: 'unbreakable', title: '无法破坏', label: '无法破坏',
			color: '#6a4a8c', icon: 'img/c_unbreakable.png',
			fields: []
		},
		{
			/* 组件值就是一个整数（scalar + int 字段）→ damage=50 */
			type: 'damage', title: '损坏值', label: '损坏值',
			color: '#55606b', icon: 'img/c_damage.png',
			scalar: true,
			fields: [
				{ key: 'value', label: '损坏值', kind: 'int', min: 0, default: 0,
					title: 'damage：物品已损坏的值（整数，默认 0，生成时会夹到不小于 0）' }
			]
		},
		{
			/* 两个字段用 ':' 拼成一个字符串（scalar + join）→ item_model="minecraft:text" */
			type: 'item_model', title: '模型映射', label: '模型映射',
			color: '#7a5ac8', icon: 'img/c_item_model.png',
			scalar: true, join: ':',
			fields: [
				{ key: 'namespace', label: '命名空间', kind: 'string', default: '',
					title: '命名空间：资源位置冒号前面的部分（如 minecraft）' },
				{ key: 'file', label: '文件名', kind: 'string', default: '',
					title: '文件名：资源位置冒号后面的部分（如 text）' }
			]
		},
		{
			/* 一个整数属性，键名就是 value → enchantable={value:1} */
			type: 'enchantable', title: '附魔能力', label: '附魔能力',
			color: '#3f4a8c', icon: 'img/c_enchantable.png',
			fields: [
				{ key: 'value', label: '能力值', kind: 'int', min: 1, default: 1,
					title: 'value：物品的附魔能力（整数，默认 1，生成时会夹到不小于 1）' }
			]
		},
		{
			/* 和「自定义名称」同构：组件值就是多个文本组成的数组 → item_name=[{text:...}] */
			type: 'item_name', title: '默认名称', label: '默认名称',
			color: '#6b6b5a', icon: 'img/c_item_name.png',
			scalar: true,
			fields: [NAME_FIELD('item_name：物品的默认名称，值是一个文本组件列表，由连到本组件的「文本」组件提供，可以连接多个')]
		},
		{
			/* 和「默认名称」同构：lore 本身就是一个文本组件列表（每项一行介绍） */
			type: 'lore', title: '物品介绍', label: '物品介绍',
			color: '#8c3a5a', icon: 'img/c_lore.png',
			scalar: true,
			fields: [NAME_FIELD('lore：物品的介绍（每连接一个「文本」组件就是一行），值是一个文本组件列表，可以连接多个', '介绍')]
		},
		{
			type: 'tooltip_display', title: '提示框显示', label: '隐藏提示',
			color: '#6d7b8d', icon: 'img/c_tooltip_display.png',
			fields: [
				{ key: 'hidden_components', label: '隐藏组件', itemLabel: '组件', kind: 'strings', default: [], omitEmpty: true,
					hint: '（不隐藏组件）',
					title: 'hidden_components：不在提示框中显示其数据的组件 ID 列表（如 minecraft:enchantments），可添加多个' },
				{ key: 'hide_tooltip', label: '隐藏整个提示', kind: 'bool', default: false,
					title: 'hide_tooltip：为 true 时完全隐藏该物品的提示框（默认 false）' }
			]
		},
		{
			type: 'jukebox_playable', title: '唱片机可播放', label: '唱片机',
			color: '#8c5a2e', icon: 'img/c_jukebox.png',
			fields: [
				{ key: 'song', label: '歌曲ID', kind: 'select', valueType: 'string', default: 'minecraft:cat',
					keepUnknown: true, keepNs: true, options: JUKEBOX_SONGS,
					title: 'song：唱片机播放的歌曲 ID（1.21.11 全部唱片）' },
				{ key: 'show_in_tooltip', label: '提示中显示', kind: 'bool', default: true,
					title: 'show_in_tooltip：是否在提示框中显示歌曲名称（默认 true）' }
			]
		},
		{
			type: 'equippable', title: '可装备', label: '可装备',
			color: '#4a6b8c', icon: 'img/c_equippable.png',
			fields: [
				{ key: 'slot', label: '装备槽位', kind: 'select', valueType: 'string', default: 'head',
					title: 'slot：该物品可以装备到的槽位（必填）',
					options: [
						{ value: 'head', label: 'head' },
						{ value: 'chest', label: 'chest' },
						{ value: 'legs', label: 'legs' },
						{ value: 'feet', label: 'feet' },
						{ value: 'body', label: 'body' },
						{ value: 'mainhand', label: 'mainhand' },
						{ value: 'offhand', label: 'offhand' },
						{ value: 'saddle', label: 'saddle' }
					] },
				{ key: 'equip_sound', label: '装备音效', kind: 'string', default: '', omitEmpty: true,
					title: 'equip_sound：装备时播放的音效（命名空间ID，留空则不输出）' },
				{ key: 'asset_id', label: '装备模型', kind: 'string', default: '', omitEmpty: true,
					title: 'asset_id：装备时使用的 equipment 模型资源位置（留空则不输出）' },
				{ key: 'camera_overlay', label: '视角覆盖', kind: 'string', default: '', omitEmpty: true,
					title: 'camera_overlay：装备时使用的视角覆盖纹理资源位置（留空则不输出）' },
				{ key: 'allowed_entities', label: '允许装备的实体', itemLabel: '实体', kind: 'strings', default: [], omitEmpty: true,
					hint: '（所有实体）',
					title: 'allowed_entities：允许装备该物品的实体 ID 列表，可添加多个；留空表示所有实体' },
				{ key: 'dispensable', label: '发射器可发射', kind: 'bool', default: true,
					title: 'dispensable：是否可以被发射器发射（默认 true）' },
				{ key: 'swappable', label: '右键装备', kind: 'bool', default: true,
					title: 'swappable：是否可以通过右键装备到对应槽位（默认 true）' },
				{ key: 'damage_on_hurt', label: '受伤时损耗', kind: 'bool', default: true,
					title: 'damage_on_hurt：穿戴者受伤时该物品是否损耗耐久（默认 true）' },
				{ key: 'equip_on_interact', label: '对生物使用装备', kind: 'bool', default: false,
					title: 'equip_on_interact：是否可以对目标生物使用并为其装备（默认 false）' },
				{ key: 'can_be_sheared', label: '可被剪下', kind: 'bool', default: false,
					title: 'can_be_sheared：是否可以用剪刀从目标生物身上剪下（默认 false）' },
				{ key: 'shearing_sound', label: '剪下音效', kind: 'string', default: '', omitEmpty: true,
					title: 'shearing_sound：剪下时播放的音效（命名空间ID，留空则不输出）' }
			]
		},
		{
			type: 'enchantment_glint_override', title: '附魔光效覆盖', label: '光效覆盖',
			color: '#7b3fa0', icon: 'img/c_glint.png',
			scalar: true,
			fields: [
				{ key: 'value', label: '附魔光效', kind: 'bool', default: false,
					title: 'enchantment_glint_override：强制开启或关闭物品的附魔光效（默认 false）' }
			]
		},
		{
			type: 'damage_type', title: '伤害类型', label: '伤害类型',
			color: '#8c3a2e', icon: 'img/c_damage_type.png',
			scalar: true,
			fields: [
				{ key: 'value', label: '伤害类型', kind: 'select', valueType: 'string', default: 'minecraft:player_attack',
					keepUnknown: true, keepNs: true, options: DAMAGE_TYPES,
					title: 'damage_type：该物品造成的伤害类型 ID（1.21.11 全部伤害类型）' }
			]
		},
		{
			/* 工具：规则列表 + 三个全局字段，卡片和代码都是单独实现的 */
			type: 'tool', title: '工具', label: '工具',
			color: '#6b7b4a', icon: 'img/c_tool.png',
			fields: []
		},
		{
			/* 自定义数据：任意 SNBT 复合，卡片和代码都是单独实现的 */
			type: 'custom_data', title: '自定义数据', label: '自定义数据',
			color: '#555f8c', icon: 'img/c_custom_data.png',
			fields: []
		},
		{
			type: 'text', title: '文本', label: '文本',
			color: '#8c7a5a', icon: 'img/c_text.png',
			repeatable: true, bare: true, child: true,
			fields: [
				{ key: 'text', label: '文本内容', kind: 'string', default: '',
					title: 'text：文本内容（可以是空字符串）' },
				{ key: 'color', label: '文本颜色', kind: 'string', default: '#FFFFFF',
					title: 'color：文本颜色，十六进制写法（默认 #FFFFFF 白色）' },
				{ key: 'bold', label: '文本粗细', kind: 'bool', default: false,
					title: 'bold：是否加粗（默认 false，true/false 都会输出）' },
				{ key: 'italic', label: '文本斜体', kind: 'bool', default: false,
					title: 'italic：是否斜体（默认 false，true/false 都会输出）' },
				{ key: 'underlined', label: '文本下划线', kind: 'bool', default: false,
					title: 'underlined：是否带下划线（默认 false，true/false 都会输出）' },
				{ key: 'strikethrough', label: '文本删除线', kind: 'bool', default: false,
					title: 'strikethrough：是否带删除线（默认 false，true/false 都会输出）' },
				{ key: 'obfuscated', label: '随机字符', kind: 'bool', default: false,
					title: 'obfuscated：是否使用随机字符（乱码效果，默认 false，true/false 都会输出）' }
			]
		}
	];

	var SCHEMA_MAP = {};
	COMPONENT_SCHEMAS.forEach(function (s) { SCHEMA_MAP[s.type] = s; });

	/* 工具栏按钮：功能组件 = 同名只能有一个；数据组件 = 同名可以有多个 */
	var MANUAL_TOOLS = [
		{ type: 'food', label: '食物', name: '食物组件', color: '#c85788', icon: 'img/apple.png' },
		{ type: 'consumable', label: '消耗', name: '消耗组件', color: '#9c4bc8', icon: 'img/bread.png' },
		{ type: 'effect', label: '效果', name: '使用效果', color: '#d9883c', icon: 'img/effect.png', repeatable: true },
		{ type: 'status_effect', label: '状态', name: '状态效果', color: '#2fa8a0', icon: 'img/status.png', repeatable: true },
		{ type: 'glider', label: '滑翔', name: '滑翔组件', color: '#5a63c8', icon: 'img/glider.png' }
	];

	var ALL_TOOL_ITEMS = MANUAL_TOOLS.concat(COMPONENT_SCHEMAS.map(function (s) {
		return { type: s.type, label: s.label, name: s.title, color: s.color, icon: s.icon, repeatable: !!s.repeatable };
	}));
	var FUNC_TOOLS = ALL_TOOL_ITEMS.filter(function (t) { return !t.repeatable; });
	var DATA_TOOLS = ALL_TOOL_ITEMS.filter(function (t) { return !!t.repeatable; });

	function bsValuesOf(prop) {
		for (var i = 0; i < BLOCK_STATE_PROPS.length; i++) {
			if (BLOCK_STATE_PROPS[i].name === prop) { return BLOCK_STATE_PROPS[i].values; }
		}
		return [];
	}

	function bsKindOf(prop) {
		for (var i = 0; i < BLOCK_STATE_PROPS.length; i++) {
			if (BLOCK_STATE_PROPS[i].name === prop) { return BLOCK_STATE_PROPS[i].kind; }
		}
		return 'enum';
	}

	function clamp(v, min, max) {
		if (max < min) { return min; }
		return Math.min(Math.max(v, min), max);
	}

	/* 拷贝默认属性：对象 / 数组要深拷贝，避免多个组件共用同一份默认值 */
	function cloneProp(v) {
		if (v === null || typeof v !== 'object') { return v; }
		return JSON.parse(JSON.stringify(v));
	}

	/* ============================================================
	   SNBT 解析（导入物品 NBT / give 命令用）
		   支持：复合对象、列表、带类型前缀的数组、带后缀的数字、布尔、引号字符串
		   ============================================================ */
		function nbtStripNs(name) {
			var s = String(name === undefined || name === null ? '' : name).trim();
			var at = s.indexOf(':');
			return at >= 0 ? s.slice(at + 1) : s;
		}

		/* 按顶层分隔符切分（忽略括号和字符串里的分隔符） */
		function nbtSplitTop(text, sep) {
			var out = [];
			var depth = 0;
			var quote = '';
			var start = 0;
			for (var i = 0; i < text.length; i++) {
				var ch = text.charAt(i);
				if (quote) {
					if (ch === '\\') { i++; }
					else if (ch === quote) { quote = ''; }
					continue;
				}
				if (ch === '"' || ch === "'") { quote = ch; continue; }
				if (ch === '{' || ch === '[') { depth++; continue; }
				if (ch === '}' || ch === ']') { depth--; continue; }
				if (depth === 0 && ch === sep) {
					out.push(text.slice(start, i));
					start = i + 1;
				}
			}
			out.push(text.slice(start));
			return out;
		}

		/* 顶层第一个指定字符的位置（忽略括号和字符串里的字符） */
		function nbtFindTop(text, target) {
			var depth = 0;
			var quote = '';
			for (var i = 0; i < text.length; i++) {
				var ch = text.charAt(i);
				if (quote) {
					if (ch === '\\') { i++; }
					else if (ch === quote) { quote = ''; }
					continue;
				}
				if (ch === '"' || ch === "'") { quote = ch; continue; }
				if (ch === '{' || ch === '[') { depth++; continue; }
				if (ch === '}' || ch === ']') { depth--; continue; }
				if (depth === 0 && ch === target) { return i; }
			}
			return -1;
		}

		/* 从 start 处的 [ 找到配对的 ]，找不到返回 -1 */
		function nbtFindBracket(text, start) {
			var depth = 0;
			var quote = '';
			for (var i = start; i < text.length; i++) {
				var ch = text.charAt(i);
				if (quote) {
					if (ch === '\\') { i++; }
					else if (ch === quote) { quote = ''; }
					continue;
				}
				if (ch === '"' || ch === "'") { quote = ch; continue; }
				if (ch === '[') { depth++; }
				else if (ch === ']') {
					depth--;
					if (depth === 0) { return i; }
				}
			}
			return -1;
		}

		/* 从 start 处的 { 找到配对的 }，找不到返回 -1 */
		function nbtFindBrace(text, start) {
			var depth = 0;
			var quote = '';
			for (var i = start; i < text.length; i++) {
				var ch = text.charAt(i);
				if (quote) {
					if (ch === '\\') { i++; }
					else if (ch === quote) { quote = ''; }
					continue;
				}
				if (ch === '"' || ch === "'") { quote = ch; continue; }
				if (ch === '{') { depth++; }
				else if (ch === '}') {
					depth--;
					if (depth === 0) { return i; }
				}
			}
			return -1;
		}

		function nbtParse(text) {
			var src = String(text === undefined || text === null ? '' : text);
			var i = 0;

			function fail(msg) { throw new Error(msg + '（位置 ' + (i + 1) + '）'); }
			function skipWs() { while (i < src.length && /\s/.test(src.charAt(i))) { i++; } }

			function readQuoted() {
				var q = src.charAt(i++);
				var out = '';
				while (i < src.length) {
					var ch = src.charAt(i++);
					if (ch === '\\') {
						if (i >= src.length) { fail('字符串没有闭合'); }
						var n = src.charAt(i++);
						if (n === 'n') { out += '\n'; }
						else if (n === 't') { out += '\t'; }
						else if (n === 'r') { out += '\r'; }
						else { out += n; }
					} else if (ch === q) {
						return out;
					} else {
						out += ch;
					}
				}
				fail('字符串没有闭合');
			}

			function readKey() {
				skipWs();
				if (src.charAt(i) === '"' || src.charAt(i) === "'") { return readQuoted(); }
				var start = i;
				while (i < src.length && /[A-Za-z0-9_./+\-]/.test(src.charAt(i))) { i++; }
				if (start === i) { fail('缺少键名'); }
				return src.slice(start, i);
			}

			function readBare() {
				var start = i;
				while (i < src.length && !/[\s,{}\[\]]/.test(src.charAt(i))) { i++; }
				if (start === i) { fail('缺少值'); }
				var raw = src.slice(start, i);
				if (raw === 'true' || raw === 'false') { return raw === 'true'; }
				if (/^[+-]?\d+[bBsSlL]?$/.test(raw)) { return parseInt(raw, 10); }
				if (/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?[fFdD]?$/.test(raw)) { return parseFloat(raw); }
				return raw;
			}

			function parseCompound() {
				i++;	/* { */
				var obj = {};
				skipWs();
				if (src.charAt(i) === '}') { i++; return obj; }
				while (i < src.length) {
					var key = readKey();
					skipWs();
					if (src.charAt(i) !== ':') { fail('键「' + key + '」后面缺少冒号'); }
					i++;
					obj[key] = parseValue();
					skipWs();
					if (src.charAt(i) === ',') {
						i++;
						skipWs();
						if (src.charAt(i) === '}') { i++; return obj; }
						continue;
					}
					if (src.charAt(i) === '}') { i++; return obj; }
					fail('复合对象没有闭合');
				}
				fail('复合对象没有闭合');
			}

			function parseList() {
				i++;	/* [ */
				skipWs();
				/* 带类型前缀的数组：[B;1,2] / [I;...] / [L;...] */
				if ((src.charAt(i) === 'B' || src.charAt(i) === 'I' || src.charAt(i) === 'L')
					&& src.charAt(i + 1) === ';') {
					i += 2;
				}
				var arr = [];
				skipWs();
				if (src.charAt(i) === ']') { i++; return arr; }
				while (i < src.length) {
					arr.push(parseValue());
					skipWs();
					if (src.charAt(i) === ',') {
						i++;
						skipWs();
						if (src.charAt(i) === ']') { i++; return arr; }
						continue;
					}
					if (src.charAt(i) === ']') { i++; return arr; }
					fail('列表没有闭合');
				}
				fail('列表没有闭合');
			}

			function parseValue() {
				skipWs();
				var ch = src.charAt(i);
				if (ch === '{') { return parseCompound(); }
				if (ch === '[') { return parseList(); }
				if (ch === '"' || ch === "'") { return readQuoted(); }
				return readBare();
			}

			var value = parseValue();
			skipWs();
			if (i < src.length) { fail('有多余的字符「' + src.slice(i, i + 20) + '」'); }
			return value;
		}

		/* 组件列表：food={...},consumable={...} → [{name, value}] */
		function nbtParseAssignments(text) {
			var list = [];
			nbtSplitTop(text, ',').forEach(function (part) {
				var p = String(part).trim();
				if (!p) { return; }
				var eq = nbtFindTop(p, '=');
				if (eq < 0) { throw new Error('组件「' + p + '」缺少 ='); }
				var key = p.slice(0, eq).trim().replace(/^['"]|['"]$/g, '');
				if (!key) { throw new Error('组件名称为空'); }
				list.push({ name: nbtStripNs(key), value: nbtParse(p.slice(eq + 1).trim()) });
			});
			return list;
		}

		function nbtAssignmentsToMap(list) {
			var map = {};
			list.forEach(function (item) { map[item.name] = item.value; });
			return map;
		}

		/* /give 命令 → { itemId, components } */
		function nbtParseGive(text) {
			var m = /^\/?give\s+(\S+)\s+([^\s\[\{]+)([\s\S]*)$/i.exec(text);
			if (!m) { throw new Error('give 命令格式不对'); }
			var item = m[2];
			var rest = m[3].replace(/^\s+/, '');
			var map = {};
			var at = rest.search(/[\[\{]/);
			if (at >= 0) {
				var body = rest.slice(at);
				if (body.charAt(0) === '[') {
					var end = nbtFindBracket(body, 0);
					if (end < 0) { throw new Error('give 命令的组件方括号没有闭合'); }
					map = nbtAssignmentsToMap(nbtParseAssignments(body.slice(1, end)));
				} else {
					var close = nbtFindBrace(body, 0);
					if (close < 0) { throw new Error('give 命令的 NBT 大括号没有闭合'); }
					var obj = nbtParse(body.slice(0, close + 1));
					if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
						/* 基岩版 /give @s item 1 0 {"components":{...}} */
						map = (obj.components && typeof obj.components === 'object'
							&& !Array.isArray(obj.components)) ? obj.components : obj;
					}
				}
			}
			return { components: map, itemId: item };
		}

		/* 识别并解析一段物品 NBT / give 命令 / 组件列表 */
		function nbtParseItem(text) {
			var src = String(text === undefined || text === null ? '' : text).replace(/^\uFEFF/, '').trim();
			if (!src) { throw new Error('内容为空'); }

			if (/^\/?give(\s|$)/i.test(src)) { return nbtParseGive(src); }

			/* 方括号包起来的组件列表：[food={...},...] */
			if (src.charAt(0) === '[') {
				var end = nbtFindBracket(src, 0);
				if (end < 0) { throw new Error('方括号没有闭合'); }
				var inner = src.slice(1, end);
				if (nbtFindTop(inner, '=') >= 0) {
					return { components: nbtAssignmentsToMap(nbtParseAssignments(inner)), itemId: '' };
				}
			}

			/* 不带外层括号的组件列表：food={...},consumable={...} */
			if (src.charAt(0) !== '{' && src.charAt(0) !== '[' && nbtFindTop(src, '=') >= 0) {
				return { components: nbtAssignmentsToMap(nbtParseAssignments(src)), itemId: '' };
			}

			var obj = nbtParse(src);
			if (Array.isArray(obj)) {
				var merged = {};
				obj.forEach(function (item) {
					if (item && typeof item === 'object' && !Array.isArray(item)) {
						Object.keys(item).forEach(function (k) { merged[k] = item[k]; });
					}
				});
				return { components: merged, itemId: '' };
			}
			if (!obj || typeof obj !== 'object') { throw new Error('无法识别的 NBT 内容'); }

			/* 完整物品 NBT：{id:"...",count:1,components:{...}}（兼容 tag.components） */
			if (obj.components && typeof obj.components === 'object' && !Array.isArray(obj.components)) {
				return { components: obj.components, itemId: obj.id ? String(obj.id) : '' };
			}
			if (obj.tag && typeof obj.tag === 'object' && obj.tag.components
				&& typeof obj.tag.components === 'object' && !Array.isArray(obj.tag.components)) {
				return { components: obj.tag.components, itemId: obj.id ? String(obj.id) : '' };
			}
			return { components: obj, itemId: obj.id ? String(obj.id) : '' };
		}

		/* JS 值 → SNBT 文本（导入 tool / custom_data 时用来还原原始写法） */
		function nbtToSnbt(v) {
			if (v === null || v === undefined) { return 'null'; }
			if (typeof v === 'boolean') { return v ? 'true' : 'false'; }
			if (typeof v === 'number') { return isFinite(v) ? String(v) : '0'; }
			if (typeof v === 'string') { return JSON.stringify(v); }
			if (Array.isArray(v)) { return '[' + v.map(nbtToSnbt).join(',') + ']'; }
			if (typeof v === 'object') {
				var keys = Object.keys(v);
				if (!keys.length) { return '{}'; }
				return '{' + keys.map(function (k) {
					var key = /^[A-Za-z0-9_./+-]+$/.test(k) ? k : JSON.stringify(k);
					return key + ':' + nbtToSnbt(v[k]);
				}).join(',') + '}';
			}
			return JSON.stringify(String(v));
		}

	Vue.createApp({
		data: function () {
			return {
				WORLD: WORLD,
				animations: ANIMATIONS,
				effectTypes: EFFECT_TYPES,
				effectIds: EFFECT_IDS,
				schemas: COMPONENT_SCHEMAS,
				funcTools: FUNC_TOOLS,
				dataTools: DATA_TOOLS,
				/* 打开网页后默认存在输出组件，且不可删除 */
				components: [
					{ id: 'output', type: 'output', x: 936, y: 218 }
				],
				/* 连接线：{ id, from: 食物组件id, to: 输出组件id } */
				connections: [],
				/* 画布视图：平移 + 缩放 */
				view: { x: 0, y: 0, scale: 1 },
				/* 右键菜单 */
				menu: { visible: false, x: 0, y: 0, compId: null },
				/* 顶部提示 */
				notice: { visible: false, text: '' },
				/* 弹窗（目前用于导入失败提醒） */
				dialog: { visible: false, title: '', text: '' },
				/* give 命令导出弹窗 */
				giveDialog: { visible: false, player: '@s', item: 'minecraft:apple', count: 1 },
				/* 物品 NBT 导入弹窗 */
				nbtDialog: { visible: false, text: '', error: '' },
				outputText: '',
				flashId: null,
				draggingId: null,
				/* 当前选中的组件 id（可多选，选中显示白色边框） */
				selectedIds: [],
				/* 框选矩形（世界坐标） */
				marquee: { active: false, x0: 0, y0: 0, x1: 0, y1: 0 },
				panning: false,
				/* 组件实测尺寸：{ [id]: { w, h } } */
				sizes: {},
				seq: 0,
				noticeTimer: null
			};
		},

		computed: {
			worldStyle: function () {
				return {
					transform: 'translate(' + this.view.x + 'px,' + this.view.y + 'px) scale(' + this.view.scale + ')'
				};
			},

			foodComponent: function () {
				return this.components.find(function (c) { return c.type === 'food'; }) || null;
			},

			outputComponent: function () {
				return this.components.find(function (c) { return c.type === 'output'; }) || null;
			},

			consumableComponent: function () {
				return this.components.find(function (c) { return c.type === 'consumable'; }) || null;
			},

			beesComponent: function () {
				return this.components.find(function (c) { return c.type === 'bees'; }) || null;
			},

			/* 「方块ID」组件的父组件：指定破坏 / 指定放置（同名各只能有一个） */
			canBreakComponent: function () {
				return this.components.find(function (c) { return c.type === 'can_break'; }) || null;
			},

			canPlaceOnComponent: function () {
				return this.components.find(function (c) { return c.type === 'can_place_on'; }) || null;
			},

			/* 「方块ID」右键菜单里的可连目标（画布上存在的 指定破坏 / 指定放置，按画布顺序） */
			blockIdTargets: function () {
				return this.components.filter(function (c) {
					return c.type === 'can_break' || c.type === 'can_place_on';
				});
			},

			/* 「文本」右键菜单里的可连目标：通用实体（CustomName）、自定义名称 / 默认名称 / 物品介绍（组件值就是文本数组） */
			textTargets: function () {
				return this.components.filter(function (c) {
					return c.type === 'generic_entity' || c.type === 'custom_name'
						|| c.type === 'item_name' || c.type === 'lore';
				});
			},

			/* 当前右键的「方块ID」已经连到的父组件（菜单里「断开与…的连接」文案用） */
			menuTargetParent: function () {
				var c = this.menuComponent;
				if (!c) { return null; }
				var self = this;
				var link = this.connections.find(function (l) { return l.from === c.id; });
				if (!link) { return null; }
				return this.components.find(function (x) { return x.id === link.to; }) || null;
			},

			/* 连接线端点：随组件位置实时变化 */
			lines: function () {
				var self = this;
				var list = [];
				this.connections.forEach(function (link) {
					var a = self.components.find(function (c) { return c.id === link.from; });
					var b = self.components.find(function (c) { return c.id === link.to; });
					if (!a || !b) { return; }
					var sa = self.sizeOf(a);
					var sb = self.sizeOf(b);
					list.push({
						id: link.id,
						x1: a.x + sa.w,			/* 食物组件右侧中点 */
						y1: a.y + sa.h / 2,
						x2: b.x,				/* 输出组件左侧中点 */
						y2: b.y + sb.h / 2
					});
				});
				return list;
			},

			menuComponent: function () {
				var id = this.menu.compId;
				if (!id) { return null; }
				return this.components.find(function (c) { return c.id === id; }) || null;
			},

			isMenuTargetConnected: function () {
				var c = this.menuComponent;
				if (!c) { return false; }
				return this.connections.some(function (link) { return link.from === c.id; });
			},

			/* 状态效果组件能连的使用效果组件：type 必须是 apply_effects / remove_effects */
			eligibleEffectTargets: function () {
				return this.components.filter(function (c) {
					return c.type === 'effect' && (c.effectType === 'apply_effects' || c.effectType === 'remove_effects');
				});
			},

			statusMenuHint: function () {
				var anyEffect = this.components.some(function (c) { return c.type === 'effect'; });
				return anyEffect
					? '使用效果组件的类型需为 apply_effects / remove_effects'
					: '画布中还没有使用效果组件';
			},

			outputPlaceholder: function () {
				if (!this.connections.length) {
					return '暂无输出内容\n\n右击组件 → 连接至输出组件\n再点下方「生成并复制」';
				}
				return '暂无输出内容\n\n点击下方「生成并复制」';
			},

			/* give 命令预览：组件写法与「生成并复制」一致（Java 版 /give） */
			giveCommandText: function () {
				var self = this;
				var codes = this.collectOutput().used.map(function (c) {
					return self.componentCode(c);
				}).filter(function (s) { return !!s; });
				var player = String(this.giveDialog.player || '').trim() || '@s';
				var item = this.normalizeItemId(this.giveDialog.item);
				var count = Number(this.giveDialog.count);
				if (!isFinite(count) || count < 1) { count = 1; }
				count = Math.round(count);
				return '/give ' + player + ' ' + item
					+ (codes.length ? '[' + codes.join(',') + ']' : '') + ' ' + count;
			},

			/* 右下角显示的缩放百分比 */
			zoomText: function () {
				return Math.round(this.view.scale * 100) + '%';
			},

			/* 框选矩形的位置尺寸（世界坐标，跟随缩放） */
			marqueeStyle: function () {
				var m = this.marquee;
				return {
					left: Math.min(m.x0, m.x1) + 'px',
					top: Math.min(m.y0, m.y1) + 'px',
					width: Math.abs(m.x1 - m.x0) + 'px',
					height: Math.abs(m.y1 - m.y0) + 'px'
				};
			},

			/* 右键菜单里的删除项文案：多选时显示数量 */
			deleteMenuLabel: function () {
				var c = this.menuComponent;
				if (c && this.selectedIds.length > 1 && this.selectedIds.indexOf(c.id) >= 0) {
					return '删除选中的 ' + this.selectedIds.length + ' 个组件';
				}
				return '删除该组件';
			}
		},

		mounted: function () {
			var self = this;
			/* 先量出组件真实尺寸（居中要用），再把输出组件摆到屏幕中间 */
			this.$nextTick(function () {
				self.refreshSizes();
				self.centerOutputView();
			});

			/* 需要非 passive 监听才能在 Ctrl + 滚轮 时阻止浏览器缩放 */
			this.$refs.canvas.addEventListener('wheel', this.onWheel, { passive: false });
			/* 工具栏：鼠标滚轮 → 横向滚动（同样需要非 passive 才能 preventDefault） */
			if (this.$refs.toolbar) {
				this.$refs.toolbar.addEventListener('wheel', this.onToolbarWheel, { passive: false });
			}
			window.addEventListener('resize', this.refreshSizes);
			window.addEventListener('mousedown', this.onWindowMouseDown, true);
			window.addEventListener('keydown', this.onKeyDown);

			if (document.fonts && document.fonts.ready) {
				document.fonts.ready.then(function () { self.refreshSizes(); });
			}
		},

		beforeUnmount: function () {
			this.$refs.canvas.removeEventListener('wheel', this.onWheel);
			if (this.$refs.toolbar) {
				this.$refs.toolbar.removeEventListener('wheel', this.onToolbarWheel);
			}
			window.removeEventListener('resize', this.refreshSizes);
			window.removeEventListener('mousedown', this.onWindowMouseDown, true);
			window.removeEventListener('keydown', this.onKeyDown);
		},

		methods: {
			/* ---------------- 选中 ---------------- */
			isSelected: function (c) {
				return this.selectedIds.indexOf(c.id) >= 0;
			},

			selectComponent: function (e, c) {
				if (e && e.button !== 0) { return; }
				var additive = !!(e && (e.ctrlKey || e.metaKey));
				var i = this.selectedIds.indexOf(c.id);

				/* Ctrl + 左键：把这个组件追加进选中集合 / 从集合里取消 */
				if (additive) {
					if (i >= 0) {
						this.selectedIds = this.selectedIds.filter(function (id) { return id !== c.id; });
					} else {
						this.selectedIds = this.selectedIds.concat([c.id]);
					}
					return;
				}

				/* 点到没选中的组件：改为只选中它；点到已选中的：保持整组选中（便于批量拖动） */
				if (i < 0) {
					this.selectedIds = [c.id];
				}
			},

			/* 屏幕坐标 → 世界坐标 */
			toWorld: function (clientX, clientY) {
				var rect = this.$refs.canvas.getBoundingClientRect();
				return {
					x: (clientX - rect.left - this.view.x) / this.view.scale,
					y: (clientY - rect.top - this.view.y) / this.view.scale
				};
			},

			/* 左键在空白处拖动：框选组件（按住 Ctrl 时为追加框选） */
			startMarquee: function (e) {
				e.preventDefault();
				var self = this;
				var p = this.toWorld(e.clientX, e.clientY);
				var moved = false;
				var withCtrl = !!(e.ctrlKey || e.metaKey);
				var baseIds = withCtrl ? this.selectedIds.slice() : [];

				this.marquee.active = true;
				this.marquee.x0 = p.x;
				this.marquee.y0 = p.y;
				this.marquee.x1 = p.x;
				this.marquee.y1 = p.y;

				var onMove = function (ev) {
					var q = self.toWorld(ev.clientX, ev.clientY);
					if (Math.abs(q.x - p.x) > 2 || Math.abs(q.y - p.y) > 2) { moved = true; }
					self.marquee.x1 = q.x;
					self.marquee.y1 = q.y;
					self.updateMarqueeSelection(baseIds);
				};
				var onUp = function () {
					window.removeEventListener('mousemove', onMove);
					window.removeEventListener('mouseup', onUp);
					self.marquee.active = false;
					if (!moved) {
						/* 单击空白：取消选中（按住 Ctrl 时保留原选中） */
						if (!withCtrl) { self.selectedIds = []; }
					} else if (self.selectedIds.length > 1) {
						self.showNotice('已选中 ' + self.selectedIds.length + ' 个组件');
					}
				};

				window.addEventListener('mousemove', onMove);
				window.addEventListener('mouseup', onUp);
			},

			/* 与框选矩形相交的组件都算选中；baseIds 为追加框选时原有的选中集合 */
			updateMarqueeSelection: function (baseIds) {
				var m = this.marquee;
				var x0 = Math.min(m.x0, m.x1);
				var x1 = Math.max(m.x0, m.x1);
				var y0 = Math.min(m.y0, m.y1);
				var y1 = Math.max(m.y0, m.y1);
				var self = this;

				var merged = (baseIds || []).slice();
				this.components.forEach(function (c) {
					var s = self.sizeOf(c);
					var hit = !(c.x > x1 || c.x + s.w < x0 || c.y > y1 || c.y + s.h < y0);
					if (hit && merged.indexOf(c.id) < 0) { merged.push(c.id); }
				});
				this.selectedIds = merged;
			},

			/* ---------------- 尺寸 ---------------- */
			sizeOf: function (c) {
				if (this.sizes[c.id]) { return this.sizes[c.id]; }
				if (c.type === 'tool') {
					return { w: 304, h: 300 + (Array.isArray(c.rules) ? c.rules.length : 0) * 150 };
				}
				if (c.type === 'custom_data') { return { w: 304, h: 290 }; }
				var sc = this.schemaOf(c.type);
				if (sc) { return { w: 304, h: this.estimateHeight(sc) }; }
				return DEFAULT_SIZES[c.type] || { w: 304, h: 280 };
			},

			/* 按字段数估算组件高度（真实尺寸会从 DOM 实测后覆盖） */
			estimateHeight: function (sc) {
				var rows = 0;
				(sc.fields || []).forEach(function (f) {
					if (f.kind === 'union') { rows += 2; }
					else if (f.kind === 'strings' || f.kind === 'selectList') { rows += 2; }	/* 空列表提示 + 添加按钮 */
					else if (f.kind === 'childrenList') { rows += 2; }	/* 一行一个已连接的方块ID（+ 未连接时的提示行） */
					else if (f.kind === 'numbers') { rows += ((f.items || []).length || 1) + 1; }	/* 分量行 + 标题行 */
					else { rows += 1; }
				});
				if (sc.multi) { rows += 1; }	/* 加号按钮 */
				return 125 + rows * 50 + Math.max(0, rows - 1) * 5;
			},

			refreshSizes: function () {
				var world = this.$refs.world;
				if (!world) { return; }
				var nodes = world.querySelectorAll('.component');
				for (var i = 0; i < nodes.length; i++) {
					var el = nodes[i];
					var id = el.getAttribute('data-id');
					var w = el.offsetWidth;
					var h = el.offsetHeight;
					if (!id || !w || !h) { continue; }
					var cur = this.sizes[id];
					if (!cur || cur.w !== w || cur.h !== h) {
						this.sizes[id] = { w: w, h: h };
					}
				}
			},

			/* ---------------- 工具栏：生成组件 ---------------- */
			titleOf: function (c) {
				if (!c) { return ''; }
				if (c.type === 'food') { return '食物组件'; }
				if (c.type === 'consumable') { return '消耗组件'; }
				if (c.type === 'effect') { return '使用效果'; }
				if (c.type === 'status_effect') { return '状态效果'; }
				if (c.type === 'glider') { return '滑翔组件'; }
				var sc = this.schemaOf(c.type);
				if (sc) { return sc.title; }
				return '输出组件';
			},

			/* 标题栏配色：数据组件取自己的颜色，老组件仍用 CSS 类 */
			headerStyle: function (c) {
				var sc = this.schemaOf(c.type);
				return sc ? { background: sc.color } : {};
			},

			/* 可重复放置的组件在标题上带序号，方便区分 */
			indexOfType: function (c) {
				var list = this.components.filter(function (x) { return x.type === c.type; });
				return list.indexOf(c) + 1;
			},

			headerTitle: function (c) {
				var title = this.titleOf(c);
				if (c && this.isRepeatable(c.type)) {
					return title + ' ' + this.indexOfType(c);
				}
				return title;
			},

			addComponent: function (type) {
				var self = this;
				/* 可重复放置的组件不受“同类型只能一个”的限制 */
				if (!this.isRepeatable(type)) {
					var exist = this.components.find(function (c) { return c.type === type; });
					if (exist) {
						this.showNotice('画布中最多只能有一个' + this.titleOf(exist));
						this.flashComponent(exist);
						return;
					}
				}
				if (type !== 'food' && type !== 'consumable' && type !== 'effect'
					&& type !== 'status_effect' && type !== 'glider' && !this.isSchemaType(type)) { return; }

				var pos = this.spawnPosition(type);
				var c = { id: type + '-' + (++this.seq), type: type, x: pos.x, y: pos.y };

				/* 老式写死的组件：默认属性在 HAND_DEFAULT_PROPS 里 */
				var props = HAND_DEFAULT_PROPS[type];
				if (props) { Object.keys(props).forEach(function (k) { c[k] = cloneProp(props[k]); }); }
				/* 数据组件（schema 驱动）：按 schema 里的默认值初始化 */
				this.initSchemaFields(c);

				this.components.push(c);
				this.showNotice('已生成' + this.titleOf(c));
				this.$nextTick(function () {
					self.refreshSizes();
					self.ensureVisible(c);
				});
			},

			/* 各类组件生成时参考的“父”组件 */
			baseFor: function (type) {
				var firstEffect = this.components.find(function (c) { return c.type === 'effect'; }) || null;
				if (type === 'status_effect') {
					return firstEffect || this.consumableComponent || this.foodComponent || this.outputComponent;
				}
				if (type === 'generic_entity') {
					return this.beesComponent || this.consumableComponent || this.outputComponent;
				}
				if (type === 'effect') { return this.consumableComponent || this.foodComponent || this.outputComponent; }
				if (type === 'consumable') { return this.foodComponent || this.outputComponent; }
				return this.outputComponent;
			},

			spawnPosition: function (type) {
				var out = this.outputComponent;
				var guess = DEFAULT_SIZES[type] || { w: 304, h: 280 };
				if (this.isSchemaType(type)) {
					var sc0 = this.schemaOf(type);
					guess = { w: 304, h: this.estimateHeight(sc0) };
				}

				/* 使用效果 / 状态效果 / 滑翔 / 数据组件：在参考组件周围找一个不重叠的空位 */
				if (type === 'effect' || type === 'status_effect' || type === 'glider' || this.isSchemaType(type)) {
					return this.findSpot(guess.w, guess.h, this.baseFor(type));
				}
				/* 食物组件：按参考图的位置，生成在输出组件左侧 496px、下方 42px */
				if (type === 'food' && out) {
					return {
						x: clamp(out.x - 496, 0, WORLD.w - guess.w),
						y: clamp(out.y + 42, 0, WORLD.h - guess.h)
					};
				}
				/* 消耗组件：生成在已有组件左侧 344px 处 */
				if (type === 'consumable') {
					var base = this.foodComponent || out;
					if (base) {
						return {
							x: clamp(base.x - 344, 0, WORLD.w - guess.w),
							y: clamp(base.y, 0, WORLD.h - guess.h)
						};
					}
				}

				var rect = this.$refs.canvas.getBoundingClientRect();
				return {
					x: clamp((rect.width / 2 - this.view.x) / this.view.scale - guess.w / 2, 0, WORLD.w - guess.w),
					y: clamp((rect.height / 2 - this.view.y) / this.view.scale - guess.h / 2, 0, WORLD.h - guess.h)
				};
			},

			/* 找一个不与现有组件重叠的位置：先在参考组件周围试，再退回网格扫描 */
			findSpot: function (w, h, base) {
				var bx = base ? base.x : 440;
				var by = base ? base.y : 260;
				var bh = base ? this.sizeOf(base).h : 300;
				var i;
				var cands = [];

				for (i = 0; i < 8; i++) { cands.push({ x: bx - w - 40, y: by + i * (h + 16) }); }		/* 左 */
				for (i = 0; i < 8; i++) { cands.push({ x: bx + i * (w + 20), y: by + bh + 40 }); }		/* 下 */
				for (i = 0; i < 8; i++) { cands.push({ x: bx + 344 + i * (w + 20), y: by }); }			/* 右 */

				for (i = 0; i < cands.length; i++) {
					if (this.spotFree(cands[i].x, cands[i].y, w, h)) { return cands[i]; }
				}
				for (var y = 20; y < WORLD.h - h - 20; y += 60) {
					for (var x = 20; x < WORLD.w - w - 20; x += 60) {
						if (this.spotFree(x, y, w, h)) { return { x: x, y: y }; }
					}
				}
				return { x: 20, y: 20 };
			},

			spotFree: function (x, y, w, h) {
				var self = this;
				if (x < 0 || y < 0 || x + w > WORLD.w || y + h > WORLD.h) { return false; }
				var pad = 20;
				return !this.components.some(function (c) {
					var s = self.sizeOf(c);
					return !(x + w + pad <= c.x || c.x + s.w + pad <= x || y + h + pad <= c.y || c.y + s.h + pad <= y);
				});
			},

			/* 把某个组件摆到可视区正中间（打开网页时用输出组件调用，重置画布时也用） */
			centerOnComponent: function (c) {
				if (!c) { return; }
				var rect = this.$refs.canvas.getBoundingClientRect();
				var s = this.sizeOf(c);
				var scale = this.view.scale;
				this.view.x = (rect.width - s.w * scale) / 2 - c.x * scale;
				this.view.y = (rect.height - s.h * scale) / 2 - c.y * scale;
			},

			/* 初始视图：让输出组件居中（组件本身的世界坐标不变，只挪视图） */
			centerOutputView: function () {
				this.centerOnComponent(this.outputComponent);
			},

			resetView: function () {
				this.view = { x: 0, y: 0, scale: 1 };
				this.centerOutputView();
				this.showNotice('已重置画布：缩放 100%');
			},

			flashComponent: function (c) {
				var self = this;
				this.flashId = null;
				this.$nextTick(function () {
					self.flashId = c.id;
					setTimeout(function () {
						if (self.flashId === c.id) { self.flashId = null; }
					}, 1500);
				});
				this.ensureVisible(c);
			},

			ensureVisible: function (c) {
				var rect = this.$refs.canvas.getBoundingClientRect();
				var size = this.sizeOf(c);
				var pad = 24;
				var sx = c.x * this.view.scale + this.view.x;
				var sy = c.y * this.view.scale + this.view.y;
				var sw = size.w * this.view.scale;
				var sh = size.h * this.view.scale;
				if (sx < pad) { this.view.x += pad - sx; }
				else if (sx + sw > rect.width - pad) { this.view.x -= (sx + sw) - (rect.width - pad); }
				if (sy < pad) { this.view.y += pad - sy; }
				else if (sy + sh > rect.height - pad) { this.view.y -= (sy + sh) - (rect.height - pad); }
			},

			/* ---------------- 删除组件 ---------------- */
			removeComponent: function (c) {
				if (!c) { return; }
				if (c.type === 'output') {
					this.showNotice('输出组件不可删除');
					return;
				}
				var self = this;
				var name = this.titleOf(c);
				this.components = this.components.filter(function (x) { return x.id !== c.id; });
				/* 同时删除相关连接线 */
				this.connections = this.connections.filter(function (link) {
					return link.from !== c.id && link.to !== c.id;
				});
				delete this.sizes[c.id];
				if (this.selectedIds.indexOf(c.id) >= 0) {
					this.selectedIds = this.selectedIds.filter(function (id) { return id !== c.id; });
				}
				if (this.menu.compId === c.id) { this.closeMenu(); }
				this.showNotice('已删除' + name);
				this.$nextTick(function () { self.refreshSizes(); });
			},

			/* ---------------- 拖动组件（支持整组移动） ---------------- */
			startDrag: function (e, c) {
				if (e.button !== 0) { return; }
				if (e.target.closest && e.target.closest('.no-drag')) { return; }

				e.preventDefault();
				e.stopPropagation();
				this.closeMenu();

				var self = this;
				var startX = e.clientX;
				var startY = e.clientY;
				var scale = this.view.scale;

				/* 拖的组件在选中集合里 → 整组一起移动，否则只移动它自己 */
				var group = this.components.filter(function (x) {
					return self.selectedIds.indexOf(x.id) >= 0;
				});
				if (!group.length || this.selectedIds.indexOf(c.id) < 0) { group = [c]; }

				var origins = group.map(function (x) {
					var s = self.sizeOf(x);
					return { c: x, x: x.x, y: x.y, w: s.w, h: s.h };
				});
				this.draggingId = c.id;

				var onMove = function (ev) {
					var dx = (ev.clientX - startX) / scale;
					var dy = (ev.clientY - startY) / scale;
					origins.forEach(function (o) {
						o.c.x = clamp(o.x + dx, 0, WORLD.w - o.w);
						o.c.y = clamp(o.y + dy, 0, WORLD.h - o.h);
					});
				};
				var onUp = function () {
					self.draggingId = null;
					window.removeEventListener('mousemove', onMove);
					window.removeEventListener('mouseup', onUp);
				};

				window.addEventListener('mousemove', onMove);
				window.addEventListener('mouseup', onUp);
			},

			/* ---------------- 画布：中键平移 / 左键框选 ---------------- */
			onCanvasMouseDown: function (e) {
				this.closeMenu();

				/* 中键：拖动画面（在组件上按下也可以） */
				if (e.button === 1) {
					e.preventDefault();
					this.startPan(e);
					return;
				}
				if (e.button !== 0) { return; }

				/* 左键点在组件上：交给组件自己的拖动逻辑 */
				if (e.target.closest && e.target.closest('.component')) { return; }

				/* 左键点在空白处：框选 */
				this.startMarquee(e);
			},

			startPan: function (e) {
				var self = this;
				var startX = e.clientX;
				var startY = e.clientY;
				var originX = this.view.x;
				var originY = this.view.y;
				this.panning = true;

				var onMove = function (ev) {
					self.view.x = originX + (ev.clientX - startX);
					self.view.y = originY + (ev.clientY - startY);
				};
				var onUp = function () {
					self.panning = false;
					window.removeEventListener('mousemove', onMove);
					window.removeEventListener('mouseup', onUp);
				};

				window.addEventListener('mousemove', onMove);
				window.addEventListener('mouseup', onUp);
			},

			onWheel: function (e) {
				e.preventDefault();
				var rect = this.$refs.canvas.getBoundingClientRect();

				if (e.ctrlKey || e.metaKey) {
					var mx = e.clientX - rect.left;
					var my = e.clientY - rect.top;
					var oldScale = this.view.scale;
					var factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
					var scale = clamp(oldScale * factor, 0.3, 2.5);
					this.view.x = mx - (mx - this.view.x) * (scale / oldScale);
					this.view.y = my - (my - this.view.y) * (scale / oldScale);
					this.view.scale = scale;
				} else {
					this.view.x -= e.deltaX;
					this.view.y -= e.deltaY;
				}
			},

			/* 工具栏：鼠标滚轮 / 触控板 → 横向滚动切换分组按钮（内容没超出时不拦截） */
			onToolbarWheel: function (e) {
				var el = this.$refs.toolbar;
				if (!el) { return; }
				/* 按钮没超出工具栏宽度：不需要横向滚动，交回浏览器 */
				if (el.scrollWidth <= el.clientWidth) { return; }
				/* Ctrl / Cmd + 滚轮 是缩放，交给浏览器 */
				if (e.ctrlKey || e.metaKey) { return; }

				var step = (e.deltaY || 0) + (e.deltaX || 0);	/* 竖直滚轮 + 触控板横向滑动都算 */
				if (!step) { return; }
				if (e.deltaMode === 1) { step *= 32; }			/* 以“行”为单位（Firefox 常见）→ 折算成像素 */
				else if (e.deltaMode === 2) { step *= el.clientWidth; }	/* 以“页”为单位 */

				e.preventDefault();
				var max = el.scrollWidth - el.clientWidth;
				el.scrollLeft = Math.max(0, Math.min(max, el.scrollLeft + step));
			},

			/* ---------------- 右键菜单 ---------------- */
			openMenu: function (e, c) {
				e.preventDefault();
				e.stopPropagation();
				this.menu.visible = true;
				this.menu.compId = c.id;
				this.menu.x = e.clientX;
				this.menu.y = e.clientY;

				var self = this;
				this.$nextTick(function () { self.fitMenu(); });
			},

			fitMenu: function () {
				var el = this.$refs.menu;
				if (!el) { return; }
				var pad = 8;
				var w = el.offsetWidth;
				var h = el.offsetHeight;
				this.menu.x = clamp(this.menu.x, pad, Math.max(pad, window.innerWidth - w - pad));
				this.menu.y = clamp(this.menu.y, pad, Math.max(pad, window.innerHeight - h - pad));
			},

			closeMenu: function () {
				if (this.menu.visible) {
					this.menu.visible = false;
					this.menu.compId = null;
				}
			},

			onWindowMouseDown: function (e) {
				if (!this.menu.visible) { return; }
				if (e.target.closest && e.target.closest('.context-menu')) { return; }
				this.closeMenu();
			},

			onKeyDown: function (e) {
				if (e.key === 'Escape') { this.closeMenu(); return; }

				/* Delete / Backspace：批量删除选中组件（输入框里编辑时不触发） */
				if (e.key === 'Delete' || e.key === 'Backspace') {
					var tag = (document.activeElement && document.activeElement.tagName) || '';
					if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') { return; }
					if (!this.selectedIds.length) { return; }
					e.preventDefault();
					this.removeSelection();
				}
			},

			/* 连接：状态效果 → 使用效果，使用效果 → 消耗，其余 → 输出 */
			connectTo: function (target) {
				var c = this.menuComponent;
				if (!c || !target) { this.closeMenu(); return; }

				this.connections = this.connections.filter(function (link) { return link.from !== c.id; });
				this.connections.push({ id: 'link-' + (++this.seq), from: c.id, to: target.id });
				this.closeMenu();
				this.showNotice('已连接到' + this.titleOf(target));
			},

			connectMenuTarget: function () {
				var c = this.menuComponent;
				if (!c) { this.closeMenu(); return; }

				if (c.type === 'effect') { this.connectTo(this.consumableComponent); return; }

				/* 方块ID → 指定破坏 / 指定放置 组件（blocks 数组的一项），可以连多个；
				   菜单里会列出画布上存在的目标（blockIdTargets），这里给的是默认目标 */
				if (c.type === 'block_id') {
					this.connectTo(this.canBreakComponent || this.canPlaceOnComponent);
					return;
				}

				/* 文本 → 通用实体的 CustomName（文本组件列表的一项），可以连多个；
				   菜单里会列出画布上存在的通用实体（textTargets），这里给的是默认目标 */
				if (c.type === 'text') {
					this.connectTo(this.textTargets[0] || null);
					return;
				}

				/* 通用实体 → 蜜蜂组件；蜜蜂组件最多只连一个通用实体 */
				if (c.type === 'generic_entity') {
					var bees = this.beesComponent;
					if (!bees) { this.closeMenu(); return; }
					var before = this.connections.length;
					this.connections = this.connections.filter(function (link) {
						return !(link.to === bees.id && link.from !== c.id);
					});
					var replaced = this.connections.length !== before;
					this.connectTo(bees);
					if (replaced) { this.showNotice('蜜蜂组件的实体数据已替换为本组件'); }
					return;
				}

				this.connectTo(this.outputComponent);
			},

			/* 右键菜单里显示的目标名：使用效果 1（添加状态效果） */
			effectTargetLabel: function (t) {
				var opt = EFFECT_TYPES.find(function (o) { return o.value === t.effectType; });
				return this.headerTitle(t) + (opt ? '（' + opt.label + '）' : '');
			},

			/* 右键菜单里的“删除” */
			removeMenuTarget: function () {
				var c = this.menuComponent;
				if (!c) { this.closeMenu(); return; }
				/* 该组件在多选集合里 → 批量删除 */
				if (this.selectedIds.length > 1 && this.selectedIds.indexOf(c.id) >= 0) {
					this.removeSelection();
					return;
				}
				this.removeComponent(c);
			},

			/* 批量删除选中组件：输出组件始终保留 */
			removeSelection: function () {
				var self = this;
				var selected = this.components.filter(function (c) {
					return self.selectedIds.indexOf(c.id) >= 0;
				});
				if (!selected.length) { this.showNotice('还没有选中组件'); return; }

				var deletable = selected.filter(function (c) { return c.type !== 'output'; });
				if (!deletable.length) { this.showNotice('输出组件不可删除'); return; }
				if (selected.length === 1) { this.removeComponent(deletable[0]); return; }

				var keepOutput = deletable.length !== selected.length;
				var ids = deletable.map(function (c) { return c.id; });

				this.components = this.components.filter(function (c) { return ids.indexOf(c.id) < 0; });
				this.connections = this.connections.filter(function (link) {
					return ids.indexOf(link.from) < 0 && ids.indexOf(link.to) < 0;
				});
				ids.forEach(function (id) { delete self.sizes[id]; });
				/* 保留下来的（比如输出组件）继续处于选中状态 */
				this.selectedIds = this.selectedIds.filter(function (id) { return ids.indexOf(id) < 0; });
				if (this.menu.compId && ids.indexOf(this.menu.compId) >= 0) { this.closeMenu(); }

				this.showNotice('已删除 ' + ids.length + ' 个组件' + (keepOutput ? '（输出组件保留）' : ''));
			},

			/* 断开连接 */
			disconnectMenuTarget: function () {
				var c = this.menuComponent;
				if (c) {
					this.connections = this.connections.filter(function (link) { return link.from !== c.id; });
				}
				this.closeMenu();
				this.showNotice('已断开连接');
			},

			/* 子组件（不单独输出，挂在父组件的属性里） */
			isChildType: function (type) {
				if (type === 'effect' || type === 'status_effect') { return true; }
				var sc = this.schemaOf(type);
				return !!(sc && sc.child);
			},

			/* 是否可以放多个同类型组件 */
			isRepeatable: function (type) {
				if (type === 'effect' || type === 'status_effect') { return true; }
				var sc = this.schemaOf(type);
				return !!(sc && sc.repeatable);
			},

			/* 已连接到 parent 的指定类型子组件 */
			connectedChildren: function (parent, childType) {
				var self = this;
				if (!parent) { return []; }
				return this.components.filter(function (c) {
					if (c.type !== childType) { return false; }
					return self.connections.some(function (link) {
						return link.from === c.id && link.to === parent.id;
					});
				});
			},

			connectedChild: function (parent, childType) {
				return this.connectedChildren(parent, childType)[0] || null;
			},

			/* 子组件那一行显示的“已连接 N 个” */
			childCountText: function (entry, f) {
				var n = this.connectedChildren(entry, f.childType).length;
				return n ? n + ' 个' : '';
			},

			/* 连到本组件的某类子组件列表（childrenList 用，卡片上按顺序每行显示一个） */
			childrenOf: function (entry, f) {
				return this.connectedChildren(entry, f.childType);
			},

			/* 一个子组件「作为值」时的 SNBT 节点：
			   单字段裸值组件（方块ID）→ 它的字段字面量；其它（文本 / 多字段 / 复合）→ 整个复合对象 */
			valueNodeOf: function (child) {
				if (!child) { return { t: 'string', v: '' }; }
				var sc = this.schemaOf(child.type);
				if (!sc) { return { t: 'string', v: '' }; }
				if (sc.bare && sc.fields.length === 1) { return this.fieldNode(child, sc.fields[0]); }
				return this.entryNode(sc, child);
			},

			/* childrenList 里一行显示的文本：方块ID 显示中文名、文本 显示它的内容，其它子组件显示它的标题 */
			childValueText: function (child) {
				if (!child) { return ''; }
				if (child.type === 'block_id') {
					return BLOCK_NAME_OF[child.block_name] || child.block_name || '';
				}
				if (child.type === 'text') {
					return (child.text === undefined || child.text === null || child.text === '') ? '（空文本）' : String(child.text);
				}
				var sc = this.schemaOf(child.type);
				return sc ? sc.title : child.type;
			},

			/* childrenList 里一行的悬停说明：来自哪个子组件 + 它自己的代码 */
			childRowTitle: function (child, f) {
				if (!child) { return ''; }
				var code = '';
				try { code = this.componentCode(child); } catch (e) { code = ''; }
				return (f && f.title ? f.title + '\n' : '') + '来自「' + this.titleOf(child) + '」组件：' + code;
			},

			/* ---------------- 数据组件（schema 驱动） ---------------- */
			schemaOf: function (type) {
				return SCHEMA_MAP[type] || null;
			},

			isSchemaType: function (type) {
				return !!SCHEMA_MAP[type];
			},

			/* 这个 type 是不是本程序认识的组件类型（新建 / 导入校验都用） */
			isKnownType: function (type) {
				if (!type || typeof type !== 'string') { return false; }
				if (type === 'output') { return true; }
				if (Object.prototype.hasOwnProperty.call(HAND_DEFAULT_PROPS, type)) { return true; }
				if (type === 'glider') { return true; }
				return this.isSchemaType(type);
			},

			/* 按 schema 的默认值补齐组件的属性（新建组件与导入组件共用；已存在的值不覆盖） */
			initSchemaFields: function (c) {
				var sc = this.schemaOf(c.type);
				if (!sc) { return c; }
				if (sc.multi) {
					/* 数组型组件（如旗帜图案）：值是一组条目，每个条目对应一层 */
					if (!Array.isArray(c.entries) || !c.entries.length) { c.entries = [this.makeEntry(sc, null)]; }
					return c;
				}
				sc.fields.forEach(function (f) {
					if (f.kind === 'union') {
						if (!c[f.key + '__kind']) {
							c[f.key + '__kind'] = f.default || (f.types[0] && f.types[0].value);
						}
						if (c[f.key] === undefined || c[f.key] === null) {
							var ed = null;
							(f.types || []).forEach(function (t) { if (t.value === c[f.key + '__kind']) { ed = t.editor; } });
							c[f.key] = (ed && ed.default !== undefined) ? ed.default : '';
						}
					} else if (c[f.key] === undefined || c[f.key] === null) {
						/* 数组默认值要拷贝一份，避免多个组件共用同一个数组 */
						c[f.key] = Array.isArray(f.default) ? f.default.slice() : ((f.default !== undefined) ? f.default : '');
					}
				});
				return c;
			},

			/* 当前需要显示的行（支持 showIf 条件，例如 display.value 只在 override 时显示） */
			fieldsFor: function (c, entry) {
				var sc = this.schemaOf(c.type);
				if (!sc) { return []; }
				var self = this;
				var obj = entry || c;
				return sc.fields.filter(function (f) { return self.fieldVisible(obj, f); });
			},

			fieldVisible: function (c, f) {
				if (!f.showIf) { return true; }
				var keys = Object.keys(f.showIf);
				for (var i = 0; i < keys.length; i++) {
					if (c[keys[i]] !== f.showIf[keys[i]]) { return false; }
				}
				return true;
			},

			/* ---------------- 数组型组件（每个条目一层） ---------------- */
			isMultiEntry: function (c) {
				var sc = this.schemaOf(c.type);
				return !!(sc && sc.multi);
			},

			/* 要渲染的条目列表：数组型组件渲染 c.entries，其余只有一个条目（组件对象本身） */
			entryList: function (c) {
				if (this.isMultiEntry(c)) { return c.entries || []; }
				return [c];
			},

			/* 造一个条目：值类型沿用上一个条目的选择，数值一律取默认值 */			makeEntry: function (sc, prevEntry) {
				var e = {};
				sc.fields.forEach(function (f) {
					if (f.kind === 'union') {
						var kind = prevEntry
							? (prevEntry[f.key + '__kind'] || f.default)
							: (f.default || (f.types[0] && f.types[0].value));
						e[f.key + '__kind'] = kind;
						var ed = null;
						(f.types || []).forEach(function (t) { if (t.value === kind) { ed = t.editor; } });
						e[f.key] = (ed && ed.default !== undefined) ? ed.default : '';
					} else {
						e[f.key] = Array.isArray(f.default) ? f.default.slice() : ((f.default !== undefined) ? f.default : '');
					}
				});
				return e;
			},

			/* 加一层（格式跟着上一层） */
			addEntry: function (c) {
				var sc = this.schemaOf(c.type);
				if (!sc || !sc.multi) { return; }
				if (!c.entries) { c.entries = [this.makeEntry(sc, null)]; }
				var last = c.entries[c.entries.length - 1];
				c.entries.push(this.makeEntry(sc, last));
				this.showNotice('已添加第 ' + c.entries.length + ' 层');
				this.refreshSizesSoon();
			},

			/* 删除某一层（至少保留一层） */
			removeEntry: function (c, index) {
				if (!c.entries || c.entries.length <= 1) { return; }
				c.entries.splice(index, 1);
				this.showNotice('已删除第 ' + (index + 1) + ' 层');
				this.refreshSizesSoon();
			},

			/* 定长数值数组的标题行提示：把各分量名连起来显示 */
			numberHint: function (f) {
				return (f.items || []).map(function (it) { return it.label; }).join(' / ');
			},

			/* 字符串/下拉数组（如 Tags 计分板标签、骑乘实体）：添加 / 删除一条 */
			addListItem: function (entry, f) {
				if (!Array.isArray(entry[f.key])) { entry[f.key] = []; }
				var v = '';
				if (f.kind === 'selectList') {
					var opts = this.selectOptions(f).filter(function (o) { return !o.disabled; });
					v = (f.itemDefault !== undefined) ? f.itemDefault : (opts.length ? opts[0].value : '');
				}
				entry[f.key].push(v);
				this.refreshSizesSoon();
			},

			removeListItem: function (entry, f, index) {
				if (!Array.isArray(entry[f.key])) { return; }
				entry[f.key].splice(index, 1);
				this.refreshSizesSoon();
			},

			/* 下拉选项：dynamic 表示选项跟着另一个字段走；grouped 表示带分组标题 */
			selectOptions: function (f, entry) {
				if (f.dynamic) {
					var src = (entry && entry[f.dynamic]) ? bsValuesOf(entry[f.dynamic]) : [];
					return src.map(function (v) { return { value: v, label: v }; });
				}
				var src = f.options || [];
				/* 保留导入/自定义的未知值（如数据包自定义唱片、伤害类型） */
				if (f.keepUnknown && entry) {
					var cur = entry[f.key];
					if (cur && !src.some(function (o) { return o.value === cur; })) {
						src = src.concat([{ value: cur, label: cur + '（当前）' }]);
					}
				}
				if (!f.grouped) { return src; }
				var out = [];
				src.forEach(function (g, gi) {
					out.push({ value: '__group' + gi, label: '—— ' + g.group + ' ——', disabled: true });
					(g.items || []).forEach(function (o) { out.push(o); });
				});
				return out;
			},

			/* 下拉变化：若别的字段依赖本字段，且当前值不再合法，就重置为第一个可选值 */
			onSelectChanged: function (entry, f) {
				var self = this;
				var dependents = [];
				Object.keys(SCHEMA_MAP).forEach(function (t) {
					(SCHEMA_MAP[t].fields || []).forEach(function (x) {
						if (x.dynamic === f.key) { dependents.push(x); }
					});
				});
				dependents.forEach(function (d) {
					var opts = self.selectOptions(d, entry);
					var ok = opts.some(function (o) { return o.value === entry[d.key]; });
					if (!ok) { entry[d.key] = opts.length ? opts[0].value : ''; }
				});
				this.refreshSizesSoon();
			},

			/* 联合类型（一个属性有多种值类型）当前选中的类型对应的编辑器 */
			unionEditor: function (c, f) {
				var kind = c[f.key + '__kind'] || f.default;
				var found = null;
				(f.types || []).forEach(function (t) { if (t.value === kind) { found = t.editor; } });
				return found;
			},

			/* 切换值类型：换成该类型的默认值，并重新量高度 */
			onUnionKindChange: function (c, f) {
				var ed = this.unionEditor(c, f);
				if (ed) {
					if (ed.kind === 'bool') { c[f.key] = (ed.default === undefined) ? true : ed.default; }
					else if (ed.kind === 'int' || ed.kind === 'float') { c[f.key] = (ed.default === undefined) ? 0 : ed.default; }
					else if (ed.kind === 'string') { c[f.key] = (ed.default === undefined) ? '' : ed.default; }
				}
				this.refreshSizesSoon();
			},

			/* ---------------- SNBT 生成 ---------------- */
			numOr: function (v, def) {
				var n = Number(v);
				if (!isFinite(n)) { n = (typeof def === 'number') ? def : 0; }
				return n;
			},

			clampNum: function (n, min, max) {
				if (typeof min === 'number' && n < min) { n = min; }
				if (typeof max === 'number' && n > max) { n = max; }
				return n;
			},

			snbtKey: function (k) {
				return /^[A-Za-z0-9_./+-]+$/.test(k) ? k : this.quote(k);
			},

			snbtNode: function (node) {
				var self = this;
				if (!node) { return '{}'; }
				if (node.t === 'bool') { return node.v ? 'true' : 'false'; }
				if (node.t === 'int') { return String(node.v); }
				if (node.t === 'float') { return this.toFloat(node.v); }
				if (node.t === 'floatf') { return this.toFloat(node.v) + 'f'; }
				if (node.t === 'string') { return this.quote(node.v); }
				if (node.t === 'raw') { return String(node.v); }
				if (node.t === 'list') {
					return '[' + node.v.map(function (x) { return self.snbtNode(x); }).join(',') + ']';
				}
				if (node.t === 'compound') {
					var keys = Object.keys(node.v);
					if (!keys.length) { return '{}'; }
					return '{' + keys.map(function (k) {
						return self.snbtKey(k) + ':' + self.snbtNode(node.v[k]);
					}).join(',') + '}';
				}
				return '{}';
			},

			setPath: function (root, path, node) {
				var parts = String(path).split('.');
				var cur = root;
				for (var i = 0; i < parts.length - 1; i++) {
					if (!cur[parts[i]] || cur[parts[i]].t !== 'compound') {
						cur[parts[i]] = { t: 'compound', v: {} };
					}
					cur = cur[parts[i]].v;
				}
				cur[parts[parts.length - 1]] = node;
			},

			/* 单个字段 → SNBT 节点 */
			fieldNode: function (c, f) {
				if (f.omit) { return null; }
				var v = c[f.key];

				if (f.kind === 'bool') {
					/* 字段带 omitFalse 时，值为 false 则整个键不输出（目前没有字段用它，保留这个开关备用） */
					if (f.omitFalse && !v) { return null; }
					return { t: 'bool', v: !!v };
				}
				if (f.kind === 'int') {
					return { t: 'int', v: this.clampNum(Math.round(this.numOr(v, f.default)), f.min, f.max) };
				}
				if (f.kind === 'float') {
					return { t: 'float', v: this.clampNum(this.numOr(v, f.default), f.min, f.max) };
				}
				if (f.kind === 'string') {
					if (f.omitEmpty && (v === undefined || v === null || String(v).trim() === '')) { return null; }
					return { t: 'string', v: (v === undefined || v === null) ? '' : String(v) };
				}
				if (f.kind === 'select') {
					if (f.valueType === 'int') { return { t: 'int', v: this.clampNum(Math.round(this.numOr(v, 0)), f.min, f.max) }; }
					if (f.valueType === 'float') { return { t: 'float', v: this.clampNum(this.numOr(v, 0), f.min, f.max) }; }
					if (f.valueType === 'raw') { return { t: 'raw', v: String(v) }; }
					if (f.omitEmpty && (v === undefined || v === null || String(v).trim() === '')) { return null; }
					return { t: 'string', v: (v === undefined || v === null) ? '' : String(v) };
				}
				if (f.kind === 'empty') {
					return (f.valueKind === 'list') ? { t: 'list', v: [] } : { t: 'compound', v: {} };
				}
				if (f.kind === 'strings') {
					var arr = Array.isArray(v) ? v.filter(function (s) { return String(s).length > 0; }) : [];
					if (f.omitEmpty && !arr.length) { return null; }
					return { t: 'list', v: arr.map(function (s) { return { t: 'string', v: String(s) }; }) };
				}
				if (f.kind === 'selectList') {
					/* 下拉选择组成的数组（如骑乘实体）：每个元素输出 {id:"实体类型"} */
					var picked = Array.isArray(v) ? v.filter(function (s) { return String(s).length > 0; }) : [];
					return {
						t: 'list',
						v: picked.map(function (s) {
							return { t: 'compound', v: { id: { t: 'string', v: String(s) } } };
						})
					};
				}
				if (f.kind === 'numbers') {
					/* 定长数值数组（如 Rotation 的两个浮点数） */
					var nums = Array.isArray(v) ? v : [];
					var items = f.items || [];
					var nodes = [];
					for (var ni = 0; ni < items.length; ni++) {
						var it = items[ni];
						var raw = Number(nums[ni]);
						if (!isFinite(raw)) { raw = (typeof it.default === 'number') ? it.default : 0; }
						raw = this.clampNum(raw, it.min, it.max);
						nodes.push({ t: f.suffix === 'f' ? 'floatf' : 'float', v: raw });
					}
					return { t: 'list', v: nodes };
				}
				if (f.kind === 'children') {
					/* 值来自连到本组件上的子组件（如蜜蜂的 entity_data ← 通用实体） */
					var child = this.connectedChild(c, f.childType);
					var childSc = child ? this.schemaOf(child.type) : null;
					if (!child || !childSc) { return { t: 'compound', v: {} }; }
					return this.entryNode(childSc, child);
				}
				if (f.kind === 'childrenList') {
					/* 值来自连到本组件上的**多个**子组件的值组成的列表
					   （如 指定破坏的 blocks ← 多个方块ID、通用实体的 CustomName ← 多个文本） */
					var self = this;
					var kids = this.connectedChildren(c, f.childType);
					return {
						t: 'list',
						v: kids.map(function (kid) { return self.valueNodeOf(kid); })
					};
				}
				if (f.kind === 'union') {
					var ed = this.unionEditor(c, f);
					if (!ed || ed.kind === 'empty') {
						var vk = ed ? ed.valueKind : 'compound';
						return (vk === 'list') ? { t: 'list', v: [] } : { t: 'compound', v: {} };
					}
					return this.fieldNode(c, {
						key: f.key, kind: ed.kind, min: ed.min, max: ed.max,
						default: ed.default, valueType: ed.valueType, options: ed.options
					});
				}
				return null;
			},

			/* 数据组件 → [name={...}] 里的 name=... 片段 */
			schemaCode: function (c) {
				var self = this;
				var sc = this.schemaOf(c.type);
				if (!sc) { return ''; }

				/* 裸值组件：不带「组件名=」，只输出值本身
				   单字段 → 直接输出字面量（方块ID：`"blue_bed"`）；多字段 → 输出整个复合（文本：`{text:"123",...}`） */
				if (sc.bare) {
					if (sc.fields.length === 1) {
						return this.snbtNode(this.fieldNode(c, sc.fields[0]));
					}
					return this.snbtNode(this.entryNode(sc, c));
				}

				/* 数组型组件：每个条目一个对象，合成一个列表 */
				if (sc.multi) {
					var list = (c.entries || []).map(function (entry) {
						return self.snbtNode(self.entryNode(sc, entry));
					});
					return c.type + '=[' + list.join(',') + ']';
				}

				/* 动态键（block_state）：{ <属性名>: <值> } */
				if (sc.dynamicKey) {
					var keyField = null;
					var valField = null;
					sc.fields.forEach(function (f) {
						if (f.key === sc.dynamicKey) { keyField = f; }
						if (f.key === 'value') { valField = f; }
					});
					var kname = keyField ? String(c[keyField.key] || '') : '';
					if (!kname || !valField) { return c.type + '={}'; }
					/* 取值类型决定写法：布尔/整数不加引号，枚举加引号 */
					var kind = bsKindOf(kname);
					var raw = String(c[valField.key] === undefined ? '' : c[valField.key]);
					var node;
					if (kind === 'bool') { node = { t: 'raw', v: (raw === 'true') ? 'true' : 'false' }; }
					else if (kind === 'int') {
						var iv = parseInt(raw, 10);
						if (!isFinite(iv)) { iv = 0; }
						node = { t: 'raw', v: String(iv) };
					} else { node = (raw === 'true' || raw === 'false') ? { t: 'raw', v: raw } : { t: 'string', v: raw }; }
					return c.type + '={' + this.snbtKey(kname) + ':' + this.snbtNode(node) + '}';
				}

				/* 值就是第一个字段（标量或数组），例如 base_color="white"、custom_name=[{text:...}] */
				if (sc.scalar) {
					/* join：把各字段的值用分隔符拼成一个字符串（item_model="命名空间:文件名"） */
					if (sc.join) {
						var sep = String(sc.join);
						var parts = sc.fields.map(function (f) {
							var v = c[f.key];
							if (v === undefined || v === null) { return ''; }
							return String(v).trim();
						});
						return c.type + '=' + this.quote(parts.join(sep));
					}
					var f0 = sc.fields[0];
					return c.type + '=' + this.snbtNode(this.fieldNode(c, f0));
				}

				var root = this.entryNode(sc, c);
				if (sc.wrap === 'list') {
					return c.type + '=[' + this.snbtNode(root) + ']';
				}
				return c.type + '=' + this.snbtNode(root);
			},

			/* 一个条目（或非数组组件的组件对象）→ SNBT 复合节点 */
			entryNode: function (sc, entry) {
				var self = this;
				var root = { t: 'compound', v: {} };
				sc.fields.forEach(function (f) {
					if (!self.fieldVisible(entry, f)) { return; }
					var node = self.fieldNode(entry, f);
					if (!node) { return; }
					self.setPath(root.v, f.out || f.key, node);
				});
				return root;
			},

			/* ---------------- 生成代码 ---------------- */
			/* 要输出的组件：优先取已连接输出组件的，其次取画布中全部可输出的组件 */
			collectOutput: function () {
				var self = this;
				var all = this.components.filter(function (c) {
					return c.type !== 'output' && !self.isChildType(c.type);
				});
				var connected = all.filter(function (c) {
					return self.connections.some(function (link) { return link.from === c.id; });
				});
				return { all: all, connected: connected, used: connected.length ? connected : all };
			},

			generate: function () {
				var self = this;
				var r = this.collectOutput();
				if (!r.all.length) {
					this.showNotice('画布中还没有可输出的组件');
					return;
				}
				if (!r.connected.length) {
					this.showNotice('组件尚未连接，已直接输出画布中的组件');
				}

				this.outputText = '[' + r.used.map(function (c) {
					return self.componentCode(c);
				}).join(',') + ']';
				this.copyText(this.outputText);
			},

			/* ---------------- 导出 give 命令 ---------------- */
			/* 物品 ID：不写命名空间时补 minecraft: */
			normalizeItemId: function (v) {
				var s = String(v === undefined || v === null ? '' : v).trim();
				if (!s) { s = 'minecraft:apple'; }
				if (s.indexOf(':') < 0) { s = 'minecraft:' + s; }
				return s;
			},

			openGiveDialog: function () {
				this.giveDialog.visible = true;
			},

			closeGiveDialog: function () {
				this.giveDialog.visible = false;
			},

			copyGiveCommand: function () {
				var r = this.collectOutput();
				if (!r.all.length) {
					this.showNotice('画布中还没有可输出的组件');
					return;
				}
				this.copyText(this.giveCommandText);
			},

			/* 单个组件的代码： food={...} / consumable={...} / glider={} / 数据组件 */
			componentCode: function (c) {
				if (c.type === 'food') { return 'food={' + this.foodFields(c) + '}'; }
				if (c.type === 'consumable') { return 'consumable={' + this.consumableFields(c) + '}'; }
				if (c.type === 'glider') { return 'glider={}'; }
				if (c.type === 'tool') { return this.toolCode(c); }
				if (c.type === 'custom_data') { return this.customDataCode(c); }
				if (this.isSchemaType(c.type)) { return this.schemaCode(c); }
				return '';
			},

			/* 工具组件：tool={default_mining_speed:1.0,damage_per_block:1,can_destroy_blocks_in_creative:true,rules:[...]} */
			toolCode: function (c) {
				var self = this;
				var rules = Array.isArray(c.rules) ? c.rules : [];
				var parts = [
					'default_mining_speed:' + this.toFloat(Math.max(0, this.numOr(c.default_mining_speed, 1))),
					'damage_per_block:' + this.toInt(c.damage_per_block, 0, 1),
					'can_destroy_blocks_in_creative:' + (c.can_destroy_blocks_in_creative ? 'true' : 'false')
				];

				var ruleCode = rules.map(function (r) {
					var s = '{blocks:' + self.toolBlocksCode(r.blocks);
					if (r.speed !== '' && r.speed !== null && r.speed !== undefined && isFinite(Number(r.speed))) {
						s += ',speed:' + self.toFloat(Math.max(0, Number(r.speed)));
					}
					if (r.correct_for_drops !== undefined) {
						s += ',correct_for_drops:' + (r.correct_for_drops ? 'true' : 'false');
					}
					return s + '}';
				});
				parts.push('rules:[' + ruleCode.join(',') + ']');
				return 'tool={' + parts.join(',') + '}';
			},

			/* 工具的 blocks：支持方块ID、#标签，或以 [ 开头的方块列表 */
			toolBlocksCode: function (v) {
				var s = String(v === undefined || v === null ? '' : v).trim();
				if (!s) { return '""'; }
				if (s.charAt(0) === '[') {
					try {
						var arr = nbtParse(s);
						if (Array.isArray(arr)) { return nbtToSnbt(arr); }
					} catch (e) { /* 当作普通字符串 */ }
				}
				return this.quote(s);
			},

			addToolRule: function (c) {
				if (!Array.isArray(c.rules)) { c.rules = []; }
				c.rules.push({ blocks: '#minecraft:mineable/pickaxe', speed: 4, correct_for_drops: true });
				this.refreshSizesSoon();
			},

			removeToolRule: function (c, index) {
				if (!Array.isArray(c.rules)) { return; }
				c.rules.splice(index, 1);
				this.refreshSizesSoon();
			},

			/* 自定义数据：custom_data={...}，解析失败时按用户输入原样输出 */
			customDataCode: function (c) {
				var raw = String(c.data === undefined || c.data === null ? '' : c.data).trim();
				if (!raw) { return 'custom_data={}'; }
				try {
					var value = nbtParse(raw);
					if (Array.isArray(value)) { return 'custom_data={}'; }
					return 'custom_data=' + nbtToSnbt(value);
				} catch (e) {
					return 'custom_data=' + (raw.charAt(0) === '{' ? raw : '{}');
				}
			},

			foodFields: function (c) {
				return 'can_always_eat:' + (c.can_always_eat ? 'true' : 'false') +
					',nutrition:' + this.toFloat(c.nutrition) +
					',saturation:' + this.toFloat(c.saturation);
			},

			consumableFields: function (c) {
				var self = this;
				var effects = this.connectedEffects(c);
				var effectCode = effects.length
					? ',on_consume_effects:[' + effects.map(function (x) { return self.effectCode(x); }).join(',') + ']'
					: '';
				return 'animation:' + this.quote(c.animation) +
					',consume_seconds:' + this.toFloat(Math.max(0, Number(c.consume_seconds) || 0)) +
					',has_consume_particles:' + (c.has_consume_particles ? 'true' : 'false') +
					effectCode +
					',sound:' + this.quote(c.sound);
			},

			/* 单个使用效果： {type:"apply_effects",effects:[...]} */
			effectCode: function (x) {
				var self = this;
				var t = x.effectType || 'apply_effects';
				var s = '{type:' + this.quote(t);
				if (t === 'apply_effects' || t === 'remove_effects') {
					var list = this.connectedStatusEffects(x);
					s += ',effects:[' + list.map(function (e) { return self.statusEffectCode(e); }).join(',') + ']';
				} else if (t === 'play_sound') {
					s += ',sound:' + this.quote(x.sound);
				} else if (t === 'teleport_randomly') {
					s += ',diameter:' + this.toFloat(Math.max(0, Number(x.diameter) || 0)) +
						',directional_particles:' + (x.directional_particles ? 'true' : 'false');
				}
				return s + '}';
			},

			/* 单个状态效果： {ambient:true,amplifier:0,duration:100,show_icon:true,show_particles:true,id:"speed"} */
			statusEffectCode: function (e) {
				return '{ambient:' + (e.ambient ? 'true' : 'false') +
					',amplifier:' + this.toByte(e.amplifier) +
					',duration:' + this.toInt(e.duration, -1, 100) +
					',show_icon:' + (e.show_icon ? 'true' : 'false') +
					',show_particles:' + (e.show_particles ? 'true' : 'false') +
					',id:' + this.quote(e.effectId) + '}';
			},

			/* 已连接到指定使用效果组件的状态效果组件（按创建顺序） */
			connectedStatusEffects: function (effectComp) {
				var self = this;
				if (!effectComp) { return []; }
				return this.components.filter(function (c) {
					return c.type === 'status_effect' && self.connections.some(function (link) {
						return link.from === c.id && link.to === effectComp.id;
					});
				});
			},

			/* 已连接到指定消耗组件的使用效果组件（按创建顺序） */
			connectedEffects: function (consumable) {
				var self = this;
				if (!consumable) { return []; }
				return this.components.filter(function (c) {
					return c.type === 'effect' && self.connections.some(function (link) {
						return link.from === c.id && link.to === consumable.id;
					});
				});
			},

			/* 消耗组件那一行显示的“已连接 N 个” */
			effectCountText: function (c) {
				var n = this.connectedEffects(c).length;
				return n ? n + ' 个' : '';
			},

			/* 使用效果组件那一行显示的“已连接 N 个” */
			statusCountText: function (c) {
				var n = this.connectedStatusEffects(c).length;
				return n ? n + ' 个' : '';
			},

			/* 字节型：0~255 */
			toByte: function (v) {
				var n = Number(v);
				if (!isFinite(n)) { n = 0; }
				return String(Math.min(255, Math.max(0, Math.round(n))));
			},

			/* 整型：默认值 defaultVal，允许的最小值 min */
			toInt: function (v, min, defaultVal) {
				var n = Number(v);
				if (!isFinite(n)) { n = defaultVal; }
				n = Math.round(n);
				if (typeof min === 'number' && n < min) { n = min; }
				return String(n);
			},

			/* 切换效果类型后组件高度会变，需要重新量一次 */
			refreshSizesSoon: function () {
				var self = this;
				this.$nextTick(function () { self.refreshSizes(); });
			},

			/* 切换使用效果的 type：若新类型不带 effects 数组，断开挂在它下面的状态效果 */
			onEffectTypeChange: function (c) {
				if (c.effectType !== 'apply_effects' && c.effectType !== 'remove_effects') {
					var before = this.connections.length;
					this.connections = this.connections.filter(function (link) { return link.to !== c.id; });
					if (this.connections.length !== before) {
						this.showNotice('该类型不带状态效果，已断开相关连接');
					}
				}
				this.refreshSizesSoon();
			},

			/* 字符串按 mc 的写法加双引号 */
			quote: function (v) {
				var s = (v === null || v === undefined) ? '' : String(v);
				return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
			},

			/* 浮点数按 mc 的写法输出：1 -> 1.0，1.6 -> 1.6 */
			toFloat: function (v) {
				var n = Number(v);
				if (!isFinite(n)) { n = 0; }
				return (n % 1 === 0) ? n.toFixed(1) : String(n);
			},

			copyText: function (text) {
				var self = this;
				var ok = function () { self.showNotice('已生成并复制到剪贴板'); };
				var fail = function () { self.showNotice('已生成代码，但复制失败，请手动选择复制'); };

				if (navigator.clipboard && navigator.clipboard.writeText) {
					navigator.clipboard.writeText(text).then(ok).catch(function () {
						if (self.fallbackCopy(text)) { ok(); } else { fail(); }
					});
				} else {
					if (this.fallbackCopy(text)) { ok(); } else { fail(); }
				}
			},

			fallbackCopy: function (text) {
				try {
					var ta = document.createElement('textarea');
					ta.value = text;
					ta.style.position = 'fixed';
					ta.style.left = '-9999px';
					document.body.appendChild(ta);
					ta.select();
					var done = document.execCommand('copy');
					document.body.removeChild(ta);
					return done;
				} catch (err) {
					return false;
				}
			},

			/* ---------------- 导入物品 NBT ---------------- */
			openNbtDialog: function () {
				this.nbtDialog.visible = true;
				this.nbtDialog.error = '';
			},

			closeNbtDialog: function () {
				this.nbtDialog.visible = false;
			},

			doNbtImport: function () {
				var text = String(this.nbtDialog.text || '').trim();
				if (!text) {
					this.nbtDialog.error = '请先粘贴物品 NBT 或 give 命令';
					return;
				}
				var parsed;
				try {
					parsed = nbtParseItem(text);
				} catch (e) {
					this.nbtDialog.error = e && e.message ? e.message : String(e);
					return;
				}
				var built = this.buildCanvasFromItem(parsed.components || {});
				if (built.error) {
					this.nbtDialog.error = built.error
						+ (built.warnings && built.warnings.length ? '：' + built.warnings.join('；') : '');
					return;
				}

				this.applyImport({
					components: built.components,
					connections: built.connections,
					view: null,
					seq: built.seq
				});
				if (parsed.itemId) { this.giveDialog.item = parsed.itemId; }
				this.nbtDialog.visible = false;
				this.nbtDialog.error = '';

				var count = built.components.length - 1;	/* 去掉输出组件 */
				this.showNotice('已导入 ' + count + ' 个组件'
					+ (built.warnings.length ? '，忽略了 ' + built.warnings.length + ' 个不支持的部分' : ''));
				if (built.warnings.length) {
					this.openDialog('部分内容未导入',
						built.warnings.slice(0, 10).join('\n') + (built.warnings.length > 10 ? '\n……' : ''));
				}
			},

			/* 把物品组件对象还原成画布组件 + 连接线 */
			buildCanvasFromItem: function (map) {
				var self = this;
				var ctx = { seq: 0, comps: [], links: [], warnings: [] };

				var make = function (type) {
					var c = { id: type + '-' + (++ctx.seq), type: type, x: 0, y: 0 };
					var props = HAND_DEFAULT_PROPS[type];
					if (props) {
						Object.keys(props).forEach(function (k) { c[k] = cloneProp(props[k]); });
					}
					self.initSchemaFields(c);
					ctx.comps.push(c);
					return c;
				};
				var link = function (child, parent) {
					ctx.links.push({ id: 'link-' + (++ctx.seq), from: child.id, to: parent.id });
				};

				var boolOf = function (v) {
					if (typeof v === 'boolean') { return v; }
					if (typeof v === 'number') { return v !== 0; }
					if (typeof v === 'string') { return v === 'true' || v === '1'; }
					return false;
				};
				var numOf = function (v, def) {
					var n = Number(v);
					return isFinite(n) ? n : (typeof def === 'number' ? def : 0);
				};
				var strOf = function (v) {
					if (v === undefined || v === null) { return ''; }
					if (typeof v === 'object') { return ''; }
					return String(v);
				};
				var soundOf = function (v) {
					if (typeof v === 'string') { return v; }
					if (v && typeof v === 'object') {
						var s = v.sound_id || v.id || v.sound;
						if (typeof s === 'string') { return s; }
					}
					return '';
				};

				/* 输出组件：所有顶层组件最终都连到它 */
				var out = { id: 'output', type: 'output', x: 0, y: 0 };
				ctx.comps.push(out);
				var top = function (c) { link(c, out); };

				/* 文本组件（custom_name / item_name / lore / CustomName） */
				var addText = function (value, parent) {
					var entries = Array.isArray(value) ? value : [value];
					entries.forEach(function (item) {
						var c = make('text');
						var obj = item;
						if (typeof item === 'string') {
							var s = item;
							if (/^\s*\{/.test(s)) {
								try { obj = nbtParse(s); } catch (e) { obj = null; }
							}
							if (!obj || typeof obj !== 'object') {
								c.text = s;
								link(c, parent);
								return;
							}
						}
						if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
							if (obj.text !== undefined && obj.text !== null) { c.text = strOf(obj.text); }
							if (obj.color !== undefined) { c.color = strOf(obj.color) || '#FFFFFF'; }
							['bold', 'italic', 'underlined', 'strikethrough', 'obfuscated'].forEach(function (k) {
								if (obj[k] !== undefined) { c[k] = boolOf(obj[k]); }
							});
							if (c.text === '' && Array.isArray(obj.extra)) {
								c.text = obj.extra.map(function (x) {
									return typeof x === 'string' ? x : strOf(x && x.text);
								}).join('');
							}
						} else if (obj !== undefined && obj !== null) {
							c.text = strOf(obj);
						}
						link(c, parent);
					});
				};

				/* 方块 ID 列表（can_break / can_place_on） */
				var addBlocks = function (value, parent) {
					var ids = [];
					var push = function (v) {
						if (Array.isArray(v)) { v.forEach(push); return; }
						if (v && typeof v === 'object') {
							if (Array.isArray(v.blocks)) { v.blocks.forEach(push); return; }
							if (Array.isArray(v.predicates)) {
								v.predicates.forEach(function (p) {
									if (p && Array.isArray(p.blocks)) { p.blocks.forEach(push); }
								});
								return;
							}
							if (v.id !== undefined) { push(v.id); }
							return;
						}
						var id = nbtStripNs(strOf(v));
						if (id) { ids.push(id); }
					};
					push(value);
					ids.forEach(function (id) {
						var c = make('block_id');
						c.block_name = id;
						link(c, parent);
					});
				};

				var assignGenericEntity = function (c, data) {
					if (!data || typeof data !== 'object') { return; }
					self.applyImportedFields(c, data);
					if (data.CustomName !== undefined) { addText(data.CustomName, c); }
				};

				var assignConsumable = function (c, value) {
					var d = (value && typeof value === 'object' && !Array.isArray(value)) ? value : {};
					c.animation = strOf(d.animation) || 'eat';
					c.consume_seconds = Math.max(0, numOf(d.consume_seconds, 1.6));
					c.has_consume_particles = d.has_consume_particles === undefined
						? true : boolOf(d.has_consume_particles);
					var snd = soundOf(d.sound);
					if (snd) { c.sound = snd; }

					var effects = Array.isArray(d.on_consume_effects) ? d.on_consume_effects : [];
					effects.forEach(function (eff) {
						if (!eff || typeof eff !== 'object' || Array.isArray(eff)) { return; }
						var e = make('effect');
						e.effectType = nbtStripNs(eff.type) || 'apply_effects';
						if (eff.sound !== undefined) {
							var es = soundOf(eff.sound);
							if (es) { e.sound = es; }
						}
						if (eff.diameter !== undefined) { e.diameter = Math.max(0, numOf(eff.diameter, 16)); }
						if (eff.directional_particles !== undefined) {
							e.directional_particles = boolOf(eff.directional_particles);
						}
						link(e, c);

						if (Array.isArray(eff.effects)) {
							eff.effects.forEach(function (se) {
								if (!se || typeof se !== 'object' || Array.isArray(se)) { return; }
								var s = make('status_effect');
								s.ambient = se.ambient === undefined ? true : boolOf(se.ambient);
								s.amplifier = Math.max(0, Math.round(numOf(se.amplifier, 0)));
								s.duration = Math.round(numOf(se.duration, 100));
								s.show_icon = se.show_icon === undefined ? true : boolOf(se.show_icon);
								s.show_particles = se.show_particles === undefined ? true : boolOf(se.show_particles);
								s.effectId = nbtStripNs(se.id) || 'speed';
								link(s, e);
							});
						}
					});
				};

				var keys = Object.keys(map || {});
				keys.forEach(function (rawKey) {
					var name = nbtStripNs(rawKey);
					var value = map[rawKey];
					var c;

					switch (name) {
						case 'food': {
							c = make('food');
							var d = (value && typeof value === 'object' && !Array.isArray(value)) ? value : {};
							c.can_always_eat = boolOf(d.can_always_eat);
							c.nutrition = Math.max(0, Math.round(numOf(d.nutrition, 1)));
							c.saturation = numOf(d.saturation, 1);
							top(c);
							break;
						}
						case 'consumable':
							c = make('consumable');
							assignConsumable(c, value);
							top(c);
							break;
						case 'glider':
							c = make('glider');
							top(c);
							break;
						case 'unbreakable':
							c = make('unbreakable');
							top(c);
							break;
						case 'damage':
							c = make('damage');
							c.value = Math.max(0, Math.round(numOf(value, 0)));
							top(c);
							break;
						case 'item_model': {
							c = make('item_model');
							var model = strOf(value);
							var at = model.indexOf(':');
							c.namespace = at >= 0 ? model.slice(0, at) : '';
							c.file = at >= 0 ? model.slice(at + 1) : model;
							top(c);
							break;
						}
						case 'enchantable': {
							c = make('enchantable');
							var ev = (value && typeof value === 'object') ? value.value : value;
							c.value = Math.max(1, Math.round(numOf(ev, 1)));
							top(c);
							break;
						}
						case 'base_color':
							c = make('base_color');
							c.value = strOf(value) || 'white';
							top(c);
							break;
						case 'custom_name':
						case 'item_name':
						case 'lore':
							c = make(name);
							addText(value, c);
							top(c);
							break;
						case 'can_break':
						case 'can_place_on':
							c = make(name);
							addBlocks(value, c);
							top(c);
							break;
						case 'bees': {
							c = make('bees');
							var b = Array.isArray(value) ? value[0] : value;
							if (b && typeof b === 'object') {
								c.min_ticks_in_hive = Math.max(0, Math.round(numOf(b.min_ticks_in_hive, 0)));
								c.ticks_in_hive = Math.max(0, Math.round(numOf(b.ticks_in_hive, 0)));
								if (b.entity_data && typeof b.entity_data === 'object') {
									var ge = make('generic_entity');
									assignGenericEntity(ge, b.entity_data);
									link(ge, c);
								}
							}
							top(c);
							break;
						}
						case 'block_entity_data': {
							c = make('block_entity_data');
							var be = (value && typeof value === 'object') ? value : {};
							c.be_id = nbtStripNs(be.id) || 'chest';
							top(c);
							break;
						}
						case 'block_state': {
							c = make('block_state');
							var bs = (value && typeof value === 'object' && !Array.isArray(value)) ? value : {};
							var props = Object.keys(bs);
							if (props.length) {
								c.property = props[0];
								c.value = strOf(bs[props[0]]);
							}
							top(c);
							break;
						}
						case 'attribute_modifiers': {
							c = make('attribute_modifiers');
							var am = Array.isArray(value) ? value[0] : value;
							if (am && !Array.isArray(am) && Array.isArray(am.modifiers)) { am = am.modifiers[0]; }
							if (am && typeof am === 'object') {
								self.applyImportedFields(c, am);
								var disp = am.display;
								if (disp && typeof disp === 'object') {
									c['display.type'] = strOf(disp.type) || 'default';
									if (disp.value !== undefined) {
										if (typeof disp.value === 'string') {
											c['display.value__kind'] = 'string';
											c['display.value'] = disp.value;
										} else if (Array.isArray(disp.value)) {
											c['display.value__kind'] = 'list';
											c['display.value'] = '';
										} else {
											c['display.value__kind'] = 'compound';
											c['display.value'] = '';
										}
									}
								}
							}
							top(c);
							break;
						}
						case 'banner_patterns': {
							c = make('banner_patterns');
							var sc = self.schemaOf('banner_patterns');
							var arr = Array.isArray(value) ? value : [value];
							c.entries = arr.map(function (entry) {
								var e = self.makeEntry(sc, null);
								if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
									e.color = strOf(entry.color) || 'white';
									var p = entry.pattern;
									if (typeof p === 'string') {
										e.pattern__kind = 'string';
										e.pattern = p;
									} else if (p && typeof p === 'object') {
										e.pattern__kind = 'compound';
										e.pattern = '';
									}
								}
								return e;
							});
							top(c);
							break;
						}
						case 'attack_animation':
						case 'attack_range':
							c = make(name);
							self.applyImportedFields(c, (value && typeof value === 'object') ? value : {});
							top(c);
							break;
						case 'tool': {
							c = make('tool');
							var td = (value && typeof value === 'object' && !Array.isArray(value)) ? value : {};
							c.default_mining_speed = Math.max(0, numOf(td.default_mining_speed, 1));
							c.damage_per_block = Math.max(0, Math.round(numOf(td.damage_per_block, 1)));
							c.can_destroy_blocks_in_creative = td.can_destroy_blocks_in_creative === undefined
								? true : boolOf(td.can_destroy_blocks_in_creative);
							c.rules = (Array.isArray(td.rules) ? td.rules : []).map(function (r) {
								var rule = (r && typeof r === 'object' && !Array.isArray(r)) ? r : {};
								var blocks = rule.blocks;
								if (Array.isArray(blocks)) { blocks = nbtToSnbt(blocks); }
								return {
									blocks: strOf(blocks),
									speed: rule.speed === undefined ? '' : numOf(rule.speed, 0),
									correct_for_drops: rule.correct_for_drops === undefined
										? undefined : boolOf(rule.correct_for_drops)
								};
							});
							top(c);
							break;
						}
						case 'custom_data': {
							c = make('custom_data');
							c.data = nbtToSnbt(value);
							top(c);
							break;
						}
						default: {
							var simpleSc = self.schemaOf(name);
							if (simpleSc && !simpleSc.child) {
								c = make(name);
								if (value && typeof value === 'object' && !Array.isArray(value)) {
									self.applyImportedFields(c, value);
								} else if (simpleSc.scalar && simpleSc.fields.length === 1) {
									/* 裸值组件（如 enchantment_glint_override=true、damage_type="..."） */
									var rawObj = {};
									rawObj[simpleSc.fields[0].key] = value;
									self.applyImportedFields(c, rawObj);
								}
								top(c);
							} else {
								ctx.warnings.push('不支持的组件：' + name);
							}
						}
					}
				});

				/* 只有输出组件 → 什么都没识别出来 */
				if (ctx.comps.length <= 1) {
					return { error: '没有识别到可导入的物品组件', warnings: ctx.warnings };
				}

				this.layoutImported(ctx.comps);
				return {
					components: ctx.comps,
					connections: ctx.links,
					seq: ctx.seq,
					warnings: ctx.warnings
				};
			},

			/* 把 NBT 字段按 schema 填进组件（只覆盖 NBT 里出现的字段） */
			applyImportedFields: function (c, obj) {
				var sc = this.schemaOf(c.type);
				if (!sc || !obj || typeof obj !== 'object') { return; }
				sc.fields.forEach(function (f) {
					if (f.kind === 'children' || f.kind === 'childrenList' || f.kind === 'empty') { return; }
					var v = obj[f.out || f.key];
					if (v === undefined) { v = obj[f.key]; }
					if (v === undefined) { return; }

					if (f.kind === 'union') {
						if (typeof v === 'string') {
							c[f.key + '__kind'] = 'string';
							c[f.key] = v;
						} else if (Array.isArray(v)) {
							c[f.key + '__kind'] = 'list';
							c[f.key] = '';
						} else if (v && typeof v === 'object') {
							c[f.key + '__kind'] = 'compound';
							c[f.key] = '';
						}
						return;
					}
					if (f.kind === 'bool') {
						c[f.key] = (typeof v === 'boolean') ? v : (v === 1 || v === 'true');
					} else if (f.kind === 'int') {
						c[f.key] = Math.round(Number(v));
						if (!isFinite(c[f.key])) { c[f.key] = f.default || 0; }
					} else if (f.kind === 'float') {
						c[f.key] = Number(v);
						if (!isFinite(c[f.key])) { c[f.key] = f.default || 0; }
					} else if (f.kind === 'string') {
						if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
							c[f.key] = String(v);
						}
					} else if (f.kind === 'select') {
						if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
							var sel = String(v);
							/* keepNs：唱片 / 伤害类型这类资源 ID 需要保留命名空间 */
							c[f.key] = f.keepNs
								? (sel.indexOf(':') < 0 ? 'minecraft:' + sel : sel)
								: nbtStripNs(sel);
						}
					} else if (f.kind === 'strings') {
						c[f.key] = Array.isArray(v)
							? v.map(function (x) { return String(x); })
							: ((typeof v === 'string') ? [v] : []);
					} else if (f.kind === 'selectList') {
						c[f.key] = Array.isArray(v) ? v.map(function (x) {
							return nbtStripNs(x && typeof x === 'object' ? String(x.id === undefined ? '' : x.id) : String(x));
						}) : [];
					} else if (f.kind === 'numbers') {
						c[f.key] = Array.isArray(v) ? v.map(function (x) {
							var n = Number(x);
							return isFinite(n) ? n : 0;
						}) : [];
					}
				});
			},

			/* 导入后自动排版：顶层组件放右列、子组件放左列 */
			layoutImported: function (comps) {
				var self = this;
				var heightOf = function (c) {
					if (c.type === 'output') { return 304; }
					if (c.type === 'tool') {
						return 300 + (Array.isArray(c.rules) ? c.rules.length : 0) * 150;
					}
					if (c.type === 'custom_data') { return 290; }
					var sc = self.schemaOf(c.type);
					if (sc) { return self.estimateHeight(sc); }
					return (DEFAULT_SIZES[c.type] || { h: 280 }).h;
				};
				var out = null;
				var tops = [];
				var kids = [];
				comps.forEach(function (c) {
					if (c.type === 'output') { out = c; }
					else if (self.isChildType(c.type)) { kids.push(c); }
					else { tops.push(c); }
				});
				if (out) {
					out.x = 1180;
					out.y = 80;
				}
				var place = function (list, x) {
					var y = 60;
					var col = x;
					list.forEach(function (c) {
						var h = heightOf(c);
						if (y + h > WORLD.h - 60) {
							col -= 360;
							y = 60;
						}
						c.x = clamp(col, 0, WORLD.w - 20);
						c.y = clamp(y, 0, WORLD.h - 20);
						y += h + 24;
					});
				};
				place(tops, 820);
				place(kids, 60);
			},

			/* ---------------- 保存 / 导入（JSON 文件） ---------------- */
			/* 导出用的纯数据（不含 DOM，方便自测） */
			exportData: function () {
				return {
					app: '物品组件生成器',
					version: 1,
					savedAt: new Date().toISOString(),
					seq: this.seq,
					view: { x: this.view.x, y: this.view.y, scale: this.view.scale },
					components: JSON.parse(JSON.stringify(this.components)),
					connections: JSON.parse(JSON.stringify(this.connections))
				};
			},

			/* 「保存」：把画布导出成 json 文件下载 */
			saveToFile: function () {
				var json = JSON.stringify(this.exportData(), null, '\t');
				var name = '物品组件_' + this.stampText() + '.json';
				try {
					var blob = new Blob([json], { type: 'application/json' });
					var url = URL.createObjectURL(blob);
					var a = document.createElement('a');
					a.href = url;
					a.download = name;
					document.body.appendChild(a);
					a.click();
					document.body.removeChild(a);
					setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
					this.showNotice('已保存 ' + this.components.length + ' 个组件到 ' + name);
				} catch (e) {
					this.showNotice('保存失败：' + (e && e.message ? e.message : e));
				}
			},

			/* 文件名里的时间戳：20260921_1530 */
			stampText: function () {
				var d = new Date();
				function p(n) { return (n < 10 ? '0' : '') + n; }
				return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes());
			},

			/* 「导入」：打开文件选择框 */
			pickFile: function () {
				var el = this.$refs.fileInput;
				if (!el) { return; }
				el.value = '';		/* 允许连续导入同一个文件 */
				el.click();
			},

			onImportFile: function (e) {
				var self = this;
				var file = e && e.target && e.target.files && e.target.files[0];
				if (!file) { return; }
				if (typeof file.text === 'function') {
					file.text().then(function (text) { self.importText(text, file.name); })
						.catch(function (err) { self.importFailed('文件读取失败：' + (err && err.message ? err.message : err)); });
					return;
				}
				/* 老浏览器兜底：FileReader */
				var reader = new FileReader();
				reader.onload = function () { self.importText(String(reader.result), file.name); };
				reader.onerror = function () { self.importFailed('文件读取失败'); };
				reader.readAsText(file, 'utf-8');
			},

			/* 导入一段文本（测试直接调这个，跳过文件选择） */
			importText: function (text, name) {
				var r = this.parseImport(text);
				if (r.error) { this.importFailed(r.error); return false; }
				this.applyImport(r);
				this.showNotice('已导入 ' + r.components.length + ' 个组件' + (name ? '（' + name + '）' : ''));
				return true;
			},

			importFailed: function (reason) {
				this.openDialog('导入失败', reason);
				this.showNotice('导入失败：' + reason);
			},

			/* 校验并解析导入文件；返回 { error } 或 { components, connections, view, seq } */
			parseImport: function (text) {
				var self = this;
				var data;
				try {
					data = JSON.parse(String(text));
				} catch (e) {
					return { error: '不是合法的 JSON 文件（' + (e && e.message ? e.message : e) + '）' };
				}
				if (!data || typeof data !== 'object' || Array.isArray(data)) {
					return { error: '文件内容不是一个对象（应该是本程序「保存」出来的 json）' };
				}
				if (!Array.isArray(data.components)) {
					return { error: '缺少 components 数组（应该是本程序「保存」出来的 json）' };
				}
				if (!data.components.length) {
					return { error: 'components 数组是空的，没有可导入的组件' };
				}

				var ids = {};
				var used = {};
				var comps = [];
				for (var i = 0; i < data.components.length; i++) {
					var raw = data.components[i];
					var at = '第 ' + (i + 1) + ' 个组件';
					if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { return { error: at + '不是对象' }; }
					if (typeof raw.id !== 'string' || !raw.id) { return { error: at + '缺少 id（字符串）' }; }
					if (ids[raw.id]) { return { error: '组件 id 重复：' + raw.id }; }
					ids[raw.id] = true;
					if (!self.isKnownType(raw.type)) {
						return { error: at + '的 type 不是本程序认识的类型：' + JSON.stringify(raw.type) };
					}
					if (raw.type === 'output') {
						if (used.output) { return { error: '文件里有多个输出组件' }; }
						used.output = true;
					}
					if (used.multi && used.multi[raw.type]) { return { error: at + '的类型「' + self.titleOf(raw) + '」同名只能有一个' }; }
					if (!self.isRepeatable(raw.type)) {
						used.multi = used.multi || {};
						used.multi[raw.type] = true;
					}
					/* 坐标：缺省或非法就放到左上角；超出画布范围就夹回来 */
					var x = Number(raw.x), y = Number(raw.y);
					if (!isFinite(x)) { x = 0; }
					if (!isFinite(y)) { y = 0; }
					var c = self.normalizeComponent(raw);
					c.x = clamp(Math.round(x), 0, WORLD.w - 20);
					c.y = clamp(Math.round(y), 0, WORLD.h - 20);
					comps.push(c);
				}

				/* 连接线：必须都指向文件里的组件，且不能自连 */
				var links = [];
				var rawLinks = data.connections === undefined ? [] : data.connections;
				if (!Array.isArray(rawLinks)) { return { error: 'connections 不是数组' }; }
				for (var j = 0; j < rawLinks.length; j++) {
					var l = rawLinks[j];
					if (!l || typeof l !== 'object' || typeof l.from !== 'string' || typeof l.to !== 'string') {
						return { error: '第 ' + (j + 1) + ' 条连接线格式不对（需要 {from, to}）' };
					}
					if (!ids[l.from] || !ids[l.to]) { return { error: '第 ' + (j + 1) + ' 条连接线指向了不存在的组件' }; }
					if (l.from === l.to) { return { error: '第 ' + (j + 1) + ' 条连接线自己连自己' }; }
					links.push({ id: 'link-' + (j + 1), from: l.from, to: l.to });
				}

				/* 视图：可选，非法就忽略（导入后自动居中到输出组件） */
				var view = null;
				if (data.view && typeof data.view === 'object') {
					var vx = Number(data.view.x), vy = Number(data.view.y), vs = Number(data.view.scale);
					if (isFinite(vx) && isFinite(vy) && isFinite(vs) && vs > 0) {
						view = { x: vx, y: vy, scale: clamp(vs, 0.3, 2.5) };
					}
				}

				/* seq：取文件里的值和所有 id 里的最大编号，避免导入后新建组件撞 id */
				var seq = Number(data.seq);
				if (!isFinite(seq) || seq < 0) { seq = 0; }
				Object.keys(ids).forEach(function (id) {
					var m = /-(\d+)$/.exec(id);
					if (m) { seq = Math.max(seq, Number(m[1])); }
				});

				/* 文件里没有输出组件：补一个（画布必须有输出组件），id 冲突时换个名字 */
				if (!used.output) {
					var oid = ids['output'] ? 'output-' + (seq + 1) : 'output';
					ids[oid] = true;
					comps.push({ id: oid, type: 'output', x: 936, y: 218 });
				}

				return { components: comps, connections: links, view: view, seq: seq };
			},

			/* 补齐导入组件缺少的属性（保留文件里已有的值） */
			normalizeComponent: function (raw) {
				var c = { id: raw.id, type: raw.type, x: 0, y: 0 };
				Object.keys(raw).forEach(function (k) { c[k] = raw[k]; });
				/* 老式写死的组件：缺的属性用默认值补上 */
				var props = HAND_DEFAULT_PROPS[raw.type];
				if (props) {
					Object.keys(props).forEach(function (k) {
						if (c[k] === undefined || c[k] === null) { c[k] = cloneProp(props[k]); }
					});
				}
				/* 数据组件：按 schema 补默认值（含 multi 组件至少一层） */
				this.initSchemaFields(c);
				return c;
			},

			/* 把解析好的数据装进画布 */
			applyImport: function (r) {
				this.components = r.components;
				this.connections = r.connections;
				this.seq = r.seq;
				this.sizes = {};
				this.selectedIds = [];
				this.menu = { visible: false, x: 0, y: 0, compId: null };
				if (r.view) { this.view = { x: r.view.x, y: r.view.y, scale: r.view.scale }; }
				var self = this;
				this.$nextTick(function () {
					self.refreshSizes();
					if (!r.view) { self.centerOutputView(); }
				});
			},

			/* 「使用教程」：新标签页打开同目录下的教程页 */
			openTutorial: function () {
				var w = null;
				try {
					w = window.open('使用教程.html', '_blank');
				} catch (e) {
					w = null;
				}
				if (!w) {
					this.showNotice('浏览器拦截了新窗口，请手动打开 使用教程.html');
				}
			},

			/* ---------------- 弹窗 ---------------- */
			openDialog: function (title, text) {
				this.dialog.title = title;
				this.dialog.text = text;
				this.dialog.visible = true;
			},

			closeDialog: function () {
				this.dialog.visible = false;
			},

			/* ---------------- 顶部提示 ---------------- */
			showNotice: function (text) {
				var self = this;
				this.notice.text = text;
				this.notice.visible = true;
				if (this.noticeTimer) { clearTimeout(this.noticeTimer); }
				this.noticeTimer = setTimeout(function () {
					self.notice.visible = false;
				}, 2000);
			}
		}
	}).mount('#app');
})();

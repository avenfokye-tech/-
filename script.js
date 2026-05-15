// 老破小评估工具 JavaScript

// 朝向映射
const orientationMap = {
    'east': '东',
    'south': '南',
    'west': '西',
    'north': '北',
    'southeast': '东南',
    'northeast': '东北',
    'southwest': '西南',
    'northwest': '西北',
    'south-north': '南北通透'
};

// 设施名称映射
const facilityMap = {
    'fiveYearsOnly': '满五唯一',
    'hasElevator': '有电梯',
    'hasSchoolDistrict': '有学区',
    'hasSubway': '有地铁',
    'hasPark': '有公园',
    'hasHospital': '有医院',
    'hasMall': '有商场',
    'hasSupermarket': '有超市',
    'hasMarket': '有菜市场',
    'hasBusStation': '有公交站',
    'hasKindergarten': '有幼儿园',
    'hasPrimarySchool': '有小学',
    'hasMiddleSchool': '有中学',
    'hasUniversity': '有大学',
    'hasBank': '有银行',
    'hasPostOffice': '有邮局',
    'hasParking': '有停车场',
    'hasGym': '有健身房',
    'hasPool': '有游泳池',
    'hasTennisCourt': '有网球场',
    'hasBasketballCourt': '有篮球场',
    'hasFootballField': '有足球场',
    'hasBadmintonCourt': '有羽毛球场',
    'hasTableTennis': '有乒乓球室',
    'hasBilliards': '有台球室',
    'hasChessRoom': '有棋牌室',
    'hasReadingRoom': '有阅览室',
    'hasPlayground': '有儿童游乐场',
    'hasSeniorCenter': '有老年活动中心',
    'hasCommunityService': '有社区服务中心',
    'hasPropertyManagement': '有物业管理',
    'hasSecurity': '有安保',
    'hasSurveillance': '有监控',
    'hasAccessControl': '有门禁',
    'hasDeliveryLocker': '有快递柜',
    'hasChargingStation': '有充电桩'
};

// 城市基础单价（元/平方米）
const cityBasePrices = {
    '北京': 60000,
    '上海': 55000,
    '广州': 35000,
    '深圳': 50000,
    '杭州': 40000,
    '南京': 35000,
    '成都': 20000,
    '武汉': 18000,
    '西安': 15000,
    '重庆': 12000,
    'default': 15000
};

// 计算评估单价
function calculateUnitPrice(formData) {
    // 获取基础单价
    let basePrice = cityBasePrices[formData.city] || cityBasePrices['default'];
    
    // 建筑年代调整（房龄影响）
    const currentYear = new Date().getFullYear();
    const buildingAge = currentYear - parseInt(formData.buildYear);
    let ageFactor = 1.0;
    
    if (buildingAge > 30) {
        ageFactor = 0.7; // 超过30年房龄，折扣30%
    } else if (buildingAge > 20) {
        ageFactor = 0.8; // 20-30年房龄，折扣20%
    } else if (buildingAge > 10) {
        ageFactor = 0.9; // 10-20年房龄，折扣10%
    } else if (buildingAge > 5) {
        ageFactor = 0.95; // 5-10年房龄，折扣5%
    }
    
    // 楼层调整
    let floorFactor = 1.0;
    const floor = parseInt(formData.floor);
    const totalFloors = parseInt(formData.totalFloors);
    const floorRatio = floor / totalFloors;
    
    if (totalFloors <= 6) {
        // 多层住宅
        if (floor === 1) {
            floorFactor = 0.9; // 底层折扣
        } else if (floor === totalFloors) {
            floorFactor = 0.85; // 顶层折扣
        } else if (floorRatio >= 0.3 && floorRatio <= 0.7) {
            floorFactor = 1.05; // 中间楼层加价
        }
    } else {
        // 高层住宅
        if (floor <= 3) {
            floorFactor = 0.9; // 低层折扣
        } else if (floor >= totalFloors - 2) {
            floorFactor = 0.95; // 高层折扣
        } else if (floorRatio >= 0.3 && floorRatio <= 0.7) {
            floorFactor = 1.1; // 中间楼层加价
        }
    }
    
    // 朝向调整
    let orientationFactor = 1.0;
    switch (formData.orientation) {
        case 'south-north':
            orientationFactor = 1.15; // 南北通透加价15%
            break;
        case 'south':
            orientationFactor = 1.1; // 朝南加价10%
            break;
        case 'southeast':
        case 'southwest':
            orientationFactor = 1.05; // 东南、西南加价5%
            break;
        case 'east':
        case 'west':
            orientationFactor = 1.0; // 朝东、朝西不变
            break;
        case 'northeast':
        case 'northwest':
            orientationFactor = 0.95; // 东北、西北折扣5%
            break;
        case 'north':
            orientationFactor = 0.9; // 朝北折扣10%
            break;
    }
    
    // 设施调整
    let facilityBonus = 0;
    const facilityCount = Object.keys(facilityMap).filter(key => formData[key]).length;
    
    // 每个设施增加0.5%的加价，最多增加20%
    facilityBonus = Math.min(facilityCount * 0.005, 0.2);
    
    // 计算最终单价
    let finalPrice = basePrice * ageFactor * floorFactor * orientationFactor * (1 + facilityBonus);
    
    // 四舍五入到整数
    return Math.round(finalPrice);
}

// 计算评估总价
function calculateTotalPrice(unitPrice, area) {
    const totalPrice = unitPrice * parseFloat(area);
    // 转换为万元，保留两位小数
    return Math.round(totalPrice / 10000 * 100) / 100;
}

// 生成评估说明
function generateExplanation(formData, unitPrice, totalPrice) {
    const currentYear = new Date().getFullYear();
    const buildingAge = currentYear - parseInt(formData.buildYear);
    
    let explanation = `本次评估基于以下信息：\n`;
    explanation += `1. 房产位于${formData.city}，小区名称为${formData.community}。\n`;
    explanation += `2. 建筑面积为${formData.area}平方米，建筑年代为${formData.buildYear}年（房龄${buildingAge}年）。\n`;
    explanation += `3. 房屋位于第${formData.floor}层，总楼层为${formData.totalFloors}层，朝向为${orientationMap[formData.orientation]}。\n`;
    
    // 评估结果
    explanation += `\n评估结果：\n`;
    explanation += `• 评估单价：${unitPrice.toLocaleString()}元/平方米\n`;
    explanation += `• 评估总价：${totalPrice}万元\n`;
    
    // 价格分析
    const basePrice = cityBasePrices[formData.city] || cityBasePrices['default'];
    const priceDifference = ((unitPrice - basePrice) / basePrice * 100).toFixed(1);
    
    if (priceDifference > 0) {
        explanation += `\n价格分析：该房产评估单价高于${formData.city}基础单价${priceDifference}%，主要得益于：\n`;
    } else if (priceDifference < 0) {
        explanation += `\n价格分析：该房产评估单价低于${formData.city}基础单价${Math.abs(priceDifference)}%，主要原因是：\n`;
    } else {
        explanation += `\n价格分析：该房产评估单价与${formData.city}基础单价持平。\n`;
    }
    
    // 影响因素分析
    const factors = [];
    
    // 房龄因素
    if (buildingAge > 30) {
        factors.push('房龄超过30年，折旧较大');
    } else if (buildingAge > 20) {
        factors.push('房龄在20-30年之间，有一定折旧');
    } else if (buildingAge > 10) {
        factors.push('房龄在10-20年之间，折旧较小');
    } else if (buildingAge > 5) {
        factors.push('房龄较新，折旧很小');
    } else {
        factors.push('房龄很新，几乎没有折旧');
    }
    
    // 楼层因素
    const floor = parseInt(formData.floor);
    const totalFloors = parseInt(formData.totalFloors);
    
    if (totalFloors <= 6) {
        if (floor === 1) {
            factors.push('底层住宅，可能存在潮湿、噪音等问题');
        } else if (floor === totalFloors) {
            factors.push('顶层住宅，可能存在漏水、隔热等问题');
        } else if (floor >= 3 && floor <= 4) {
            factors.push('中间楼层，采光通风较好');
        }
    } else {
        if (floor <= 3) {
            factors.push('低层住宅，可能受周围建筑遮挡');
        } else if (floor >= totalFloors - 2) {
            factors.push('高层住宅，视野开阔但可能受风力影响');
        } else if (floor >= totalFloors * 0.3 && floor <= totalFloors * 0.7) {
            factors.push('中间楼层，采光通风视野俱佳');
        }
    }
    
    // 朝向因素
    if (formData.orientation === 'south-north') {
        factors.push('南北通透，通风采光极佳');
    } else if (formData.orientation === 'south') {
        factors.push('朝南，采光充足');
    } else if (formData.orientation === 'north') {
        factors.push('朝北，采光相对较差');
    }
    
    // 设施因素
    const facilityCount = Object.keys(facilityMap).filter(key => formData[key]).length;
    if (facilityCount > 10) {
        factors.push('配套设施非常完善，生活便利');
    } else if (facilityCount > 5) {
        factors.push('配套设施较为完善');
    } else if (facilityCount > 0) {
        factors.push('有一定配套设施');
    } else {
        factors.push('配套设施较少');
    }
    
    explanation += factors.map(factor => `• ${factor}`).join('\n');
    
    // 建议
    explanation += `\n\n投资建议：\n`;
    if (buildingAge > 30) {
        explanation += `• 该房产房龄较大，建议关注拆迁改造可能性。\n`;
    }
    if (formData.hasSchoolDistrict) {
        explanation += `• 该房产位于学区，教育资源是重要价值支撑。\n`;
    }
    if (formData.hasSubway) {
        explanation += `• 该房产靠近地铁，交通便利是重要优势。\n`;
    }
    if (formData.fiveYearsOnly) {
        explanation += `• 该房产满五唯一，交易税费较低。\n`;
    }
    
    return explanation;
}

// 获取所有表单数据
function getFormData() {
    const form = document.getElementById('propertyForm');
    const formData = {};
    
    // 获取输入字段
    formData.city = document.getElementById('city').value.trim();
    formData.community = document.getElementById('community').value.trim();
    formData.area = document.getElementById('area').value;
    formData.orientation = document.getElementById('orientation').value;
    formData.buildYear = document.getElementById('buildYear').value;
    formData.floor = document.getElementById('floor').value;
    formData.totalFloors = document.getElementById('totalFloors').value;
    
    // 获取复选框
    Object.keys(facilityMap).forEach(key => {
        const checkbox = document.getElementById(key);
        formData[key] = checkbox ? checkbox.checked : false;
    });
    
    return formData;
}

// 验证表单数据
function validateFormData(formData) {
    const errors = [];
    
    if (!formData.city) {
        errors.push('请输入所在城市');
    }
    
    if (!formData.community) {
        errors.push('请输入小区名称');
    }
    
    if (!formData.area || parseFloat(formData.area) <= 0) {
        errors.push('请输入有效的建筑面积');
    }
    
    if (!formData.orientation) {
        errors.push('请选择房屋朝向');
    }
    
    if (!formData.buildYear || parseInt(formData.buildYear) < 1900 || parseInt(formData.buildYear) > 2030) {
        errors.push('请输入有效的建筑年代（1900-2030）');
    }
    
    if (!formData.floor || parseInt(formData.floor) <= 0) {
        errors.push('请输入有效的当前楼层');
    }
    
    if (!formData.totalFloors || parseInt(formData.totalFloors) <= 0) {
        errors.push('请输入有效的总楼层');
    }
    
    if (parseInt(formData.floor) > parseInt(formData.totalFloors)) {
        errors.push('当前楼层不能大于总楼层');
    }
    
    return errors;
}

// 显示错误信息
function showErrors(errors) {
    alert('请修正以下错误：\n\n' + errors.join('\n'));
}

// 生成评估报告
function generateReport() {
    const formData = getFormData();
    
    // 验证表单
    const errors = validateFormData(formData);
    if (errors.length > 0) {
        showErrors(errors);
        return;
    }
    
    // 计算价格
    const unitPrice = calculateUnitPrice(formData);
    const totalPrice = calculateTotalPrice(unitPrice, formData.area);
    
    // 生成报告内容
    document.getElementById('reportTitle').textContent = `${formData.city}${formData.community}房产评估报告`;
    document.getElementById('reportDate').textContent = `评估日期：${new Date().toLocaleDateString('zh-CN')}`;
    
    document.getElementById('reportCity').textContent = formData.city;
    document.getElementById('reportCommunity').textContent = formData.community;
    document.getElementById('reportArea').textContent = `${formData.area}平方米`;
    document.getElementById('reportOrientation').textContent = orientationMap[formData.orientation];
    document.getElementById('reportBuildYear').textContent = `${formData.buildYear}年`;
    document.getElementById('reportFloor').textContent = `${formData.floor}/${formData.totalFloors}层`;
    
    document.getElementById('reportUnitPrice').textContent = `${unitPrice.toLocaleString()}元/平方米`;
    document.getElementById('reportTotalPrice').textContent = `${totalPrice}万元`;
    
    // 生成设施列表
    const facilitiesContainer = document.getElementById('reportFacilities');
    facilitiesContainer.innerHTML = '';
    
    Object.keys(facilityMap).forEach(key => {
        if (formData[key]) {
            const tag = document.createElement('span');
            tag.className = 'facility-tag';
            tag.textContent = facilityMap[key];
            facilitiesContainer.appendChild(tag);
        }
    });
    
    // 如果没有选择任何设施
    if (facilitiesContainer.children.length === 0) {
        facilitiesContainer.innerHTML = '<span class="facility-tag" style="background: #95a5a6;">暂无配套设施</span>';
    }
    
    // 生成评估说明
    const explanation = generateExplanation(formData, unitPrice, totalPrice);
    document.getElementById('reportExplanation').textContent = explanation;
    
    // 显示报告，隐藏表单
    document.getElementById('reportSection').classList.remove('hidden');
    
    // 滚动到报告位置
    document.getElementById('reportSection').scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
    });
}

// 打印报告
function printReport() {
    window.print();
}

// 重新评估
function newAssessment() {
    // 隐藏报告
    document.getElementById('reportSection').classList.add('hidden');
    
    // 滚动到页面顶部
    window.scrollTo({ 
        top: 0,
        behavior: 'smooth'
    });
    
    // 清空表单（可选）
    // document.getElementById('propertyForm').reset();
}

// 初始化事件监听器
function initEventListeners() {
    // 计算按钮
    document.getElementById('calculateBtn').addEventListener('click', generateReport);
    
    // 打印按钮
    document.getElementById('printReport').addEventListener('click', printReport);
    
    // 重新评估按钮
    document.getElementById('newAssessment').addEventListener('click', newAssessment);
    
    // 表单重置时隐藏报告
    document.getElementById('propertyForm').addEventListener('reset', function() {
        document.getElementById('reportSection').classList.add('hidden');
    });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initEventListeners);
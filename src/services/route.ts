/**
 * 腾讯地图路线规划服务
 * 调用腾讯地图 WebService API 获取真实步行路线
 */

import Taro from '@tarojs/taro';
import { GeoPosition } from '../types';

// 腾讯地图 API Key
const TENCENT_MAP_KEY = 'J2EBZ-LSNKD-HWL4B-PI6E5-6XNY6-KXBS2';

/**
 * 路线点
 */
interface RoutePoint {
    latitude: number;
    longitude: number;
}

/**
 * 解压腾讯地图返回的 polyline 坐标
 * 
 * 腾讯地图 polyline 压缩算法：
 * - 坐标点是一维数组，两个元素为一组（纬度,经度）
 * - 第一组值是浮点数，表示起点的绝对坐标（度数）
 * - 后续值是整数差分（单位 10^-6 度）
 */
const decompressPolyline = (polyline: number[]): RoutePoint[] => {
    const points: RoutePoint[] = [];

    if (!polyline || polyline.length < 2) {
        return points;
    }

    // 添加调试日志
    console.log('polyline 原始前5个值:', polyline.slice(0, 5));

    // 第一组值是起点的绝对坐标（已经是度数格式）
    // 需要转换为整数（乘以 1000000）以便后续累加
    let lat = Math.round(polyline[0] * 1000000);
    let lng = Math.round(polyline[1] * 1000000);

    points.push({
        latitude: lat / 1000000,
        longitude: lng / 1000000
    });

    // 累加后续的差分值（从第2组开始）
    for (let i = 2; i < polyline.length; i += 2) {
        lat += polyline[i] || 0;
        lng += polyline[i + 1] || 0;
        points.push({
            latitude: lat / 1000000,
            longitude: lng / 1000000
        });
    }

    // 调试：打印第一个和最后一个点
    if (points.length > 0) {
        console.log('解压后第一个点:', points[0]);
        console.log('解压后最后一个点:', points[points.length - 1]);
    }

    return points;
};

/**
 * 获取步行路线
 * @param from 起点坐标
 * @param to 终点坐标
 * @returns 路线点数组
 */
export const getWalkingRoute = async (
    from: GeoPosition,
    to: GeoPosition
): Promise<RoutePoint[]> => {
    try {
        console.log('开始获取步行路线:', { from, to });

        // 调用腾讯地图步行路线规划 API
        const res = await Taro.request({
            url: 'https://apis.map.qq.com/ws/direction/v1/walking/',
            method: 'GET',
            data: {
                from: `${from.latitude},${from.longitude}`,
                to: `${to.latitude},${to.longitude}`,
                key: TENCENT_MAP_KEY
            }
        });

        console.log('腾讯地图 API 返回:', res.data);

        if (res.data.status === 0 && res.data.result?.routes?.[0]) {
            const route = res.data.result.routes[0];
            const polyline = route.polyline || [];

            console.log('原始 polyline 长度:', polyline.length);
            console.log('polyline 前10个值:', polyline.slice(0, 10));
            console.log('polyline 后10个值:', polyline.slice(-10));

            // 解压 polyline 坐标
            const points = decompressPolyline(polyline);

            console.log('解析后路线点数量:', points.length);
            if (points.length > 0) {
                console.log('路线起点:', points[0]);
                console.log('路线终点:', points[points.length - 1]);
                console.log('期望终点:', to);
                return points;
            }

            // polyline 为空，使用直线路线作为降级方案
            console.log('polyline 为空，降级为直线路线');
            return [
                { latitude: from.latitude, longitude: from.longitude },
                { latitude: to.latitude, longitude: to.longitude }
            ];
        }

        // API 返回真正的错误（status 不为 0）
        console.error('API 返回错误:', res.data.message, 'status:', res.data.status);
        throw new Error(res.data.message || '路线规划失败');
    } catch (error) {
        console.error('获取步行路线失败:', error);
        console.error('错误详情:', JSON.stringify(error, null, 2));

        // 降级为简单的直线路线
        console.log('降级为直线路线');
        return [
            { latitude: from.latitude, longitude: from.longitude },
            { latitude: to.latitude, longitude: to.longitude }
        ];
    }
};

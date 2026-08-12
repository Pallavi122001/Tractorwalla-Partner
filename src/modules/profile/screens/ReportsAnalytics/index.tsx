import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { ScrollView, Dimensions, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { styles } from './styles';
import { supplierApi } from '../../../../shared/services/api/supplier.api';
import { useTheme } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  HistoryFilterBottomSheet,
  Loader,
} from '@components';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@store/useAuthStore';
import { formatFullDateTime } from '@utils';
import { FilterIcon } from '@assets/icons';
import { DummyUserImage } from '@assets/images';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { Svg, Path, Line, Circle, Rect, Text as SvgText } from 'react-native-svg';



const RevenueStats = ({ theme, data }: any) => {
  const analytics = data?.analytics || {};
  return (
    <View style={styles.statsRow}>
      <View style={styles.statBox}>
        <Text style={styles.statLabel}>Total Earnings</Text>
        <Text style={styles.statValue}>₹{analytics.totalEarnings || 0}</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statLabel}>This Week</Text>
        <Text style={styles.statValue}>₹{analytics.thisWeekEarnings || 0}</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statLabel}>This Month</Text>
        <Text style={styles.statValue}>₹{analytics.thisMonthEarnings || 0}</Text>
      </View>
    </View>
  );
};

const OrderStats = ({ theme, data }: any) => {
  const analytics = data?.analytics || {};
  return (
    <View style={styles.statsRow}>
      <View style={styles.statBox}>
        <Text style={styles.statLabel}>Total Orders</Text>
        <Text style={[styles.statValue, { color: theme.colors.AzureBlue }]}>{analytics.totalOrders || 0}</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statLabel}>Completed</Text>
        <Text style={[styles.statValue, { color: theme.colors.greenBtn }]}>{analytics.totalCompleted || 0}</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statLabel}>Cancelled</Text>
        <Text style={[styles.statValue, { color: theme.colors.primaryRed }]}>{analytics.totalCancelled || 0}</Text>
      </View>
    </View>
  );
};

const LineChart = ({ theme, data }: any) => {
  const [chartWidth, setChartWidth] = useState(0);
  const [selectedPoint, setSelectedPoint] = useState<any>(null);

  const chartHeight = 180;
  const dailyBreakdown = data?.analytics?.dailyBreakdown || [];

  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  const aggregatedByDay = new Array(7).fill(0);
  dailyBreakdown.forEach((item: any) => {
    const d = new Date(item.date);
    let dayIdx = d.getDay(); // 0 is Sunday
    dayIdx = dayIdx === 0 ? 6 : dayIdx - 1; // Map to 0=Mon, 6=Sun
    aggregatedByDay[dayIdx] += (item.netEarning || 0);
  });

  const paddingX = 15;
  const paddingY = 15;
  const usableWidth = chartWidth - (paddingX * 2);
  const usableHeight = chartHeight - (paddingY * 2);

  const maxEarnings = Math.max(...aggregatedByDay, 100);
  const values = [maxEarnings, maxEarnings * 0.75, maxEarnings * 0.5, maxEarnings * 0.25, 0].map(v => Math.round(v).toString());

  const points = aggregatedByDay.map((val: number, i: number) => {
    const x = chartWidth > 0 ? paddingX + (i / 6) * usableWidth : 0;
    const y = paddingY + usableHeight - (val / maxEarnings) * usableHeight;
    return { x, y, val, label: days[i] };
  });

  const pathData = points.reduce((acc: string, point: any, i: number) =>
    i === 0 ? `M${point.x},${point.y}` : `${acc} L${point.x},${point.y}`,
    '');

  return (
    <View style={styles.chartContainer}>
      <View style={styles.chartYAxis}>
        {values.map((val, i) => (
          <Text key={i} style={styles.yAxisText}>₹{val}</Text>
        ))}
      </View>
      <View
        style={styles.chartMain}
        onLayout={(e) => setChartWidth(e.nativeEvent.layout.width)}
      >
        {chartWidth > 0 && (
          <Svg height={chartHeight} width={chartWidth} style={{ overflow: 'visible' }}>
            {[0, 45, 90, 135, 180].map((y, i) => (
              <Line key={i} x1="0" y1={y} x2={chartWidth} y2={y} stroke="#F3F4F6" strokeWidth="1" />
            ))}

            <Path
              d={pathData}
              fill="none"
              stroke={theme.colors.AzureBlue || '#0EA5E9'}
              strokeWidth="2"
            />

            {points.map((p: any, i: number) => (
              <Circle
                key={i}
                cx={p.x}
                cy={p.y}
                r="4"
                fill={theme.colors.white || '#fff'}
                stroke={theme.colors.AzureBlue || '#0EA5E9'}
                strokeWidth="2"
                onPress={() => setSelectedPoint(p)}
              />
            ))}

            {selectedPoint && (
              <>
                <Rect
                  x={Math.max(0, Math.min(selectedPoint.x - 30, chartWidth - 60))}
                  y={Math.max(0, selectedPoint.y - 30)}
                  width="60"
                  height="22"
                  fill="#111827"
                  rx="4"
                />
                <SvgText
                  x={Math.max(30, Math.min(selectedPoint.x, chartWidth - 30))}
                  y={Math.max(15, selectedPoint.y - 15)}
                  fill="#FFFFFF"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="Poppins-Medium"
                >
                  {`₹${selectedPoint.val.toLocaleString('en-IN')}`}
                </SvgText>
              </>
            )}
          </Svg>
        )}
        <View style={styles.chartXAxis}>
          {days.map((day: any, i: number) => (
            <Text key={i} style={styles.xAxisText}>{day}</Text>
          ))}
        </View>
      </View>
    </View>
  );
};



const RecentOrderItem = ({ item, theme }: any) => (
  <View style={styles.orderCard}>
    {/* Row 1: ID + Status badge */}
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <Text style={[styles.orderIdLabel, { flex: 1, marginRight: 8 }]} numberOfLines={1} ellipsizeMode="middle">
        ID: {item.id}
      </Text>
      <View style={[styles.statusBadge, { backgroundColor: item.status === 'completed' ? theme.colors.lightgreen : '#FFE5E5' }]}>
        <Text style={[styles.statusText, { color: item.status === 'completed' ? theme.colors.brandGreen : theme.colors.primaryRed }]}>
          ● {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
        </Text>
      </View>
    </View>

    {/* Row 2: Customer Avatar + Name */}
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 }}>
      {item.profilePhotoUrl ? (
        <Image source={{ uri: getAbsoluteUrl(item.profilePhotoUrl) }} style={styles.customerAvatar} />
      ) : (
        <Image source={DummyUserImage} style={styles.customerAvatar} />
      )}
      <Text style={[styles.customerName, { marginBottom: 0, flex: 1 }]} numberOfLines={1}>{item.name}</Text>
    </View>

    <Text style={styles.partsSuppliedLabel}>Parts Supplied</Text>
    <Text style={styles.partsList}>{item.parts}</Text>
    <View style={styles.orderFooter}>
      <Text style={styles.footerLabel}>Amount</Text>
      <Text style={styles.footerValue}>₹{item.amount}</Text>
    </View>
    {/* Date at bottom */}
    <Text style={[styles.orderDate, { marginTop: 8, color: theme.colors.gray500 }]}>{item.date}</Text>
  </View>
);

const getDateRangeForFilter = (filterValue: string, customDateRange?: { start: Date | null, end: Date | null }) => {
  if (filterValue === 'dateRange' && customDateRange?.start && customDateRange?.end) {
    return {
      startDate: customDateRange.start.toISOString().split('T')[0],
      endDate: customDateRange.end.toISOString().split('T')[0]
    };
  }

  const end = new Date();
  const start = new Date();

  if (filterValue === 'last7days') {
    start.setDate(end.getDate() - 7);
  } else if (filterValue === 'thisMonth') {
    start.setDate(1);
  } else if (filterValue === 'lastMonth') {
    start.setMonth(start.getMonth() - 1);
    start.setDate(1);
    end.setMonth(end.getMonth() - 1);
    end.setDate(new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate());
  } else {
    start.setDate(end.getDate() - 30);
  }

  const queryEnd = new Date(end);
  queryEnd.setDate(queryEnd.getDate() + 1);

  return {
    startDate: start.toISOString().split('T')[0],
    endDate: queryEnd.toISOString().split('T')[0]
  };
};

const ReportsAnalyticsScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('Revenue');
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('Last 7 days');

  const [revenueData, setRevenueData] = useState<any>(null);
  const [ordersData, setOrdersData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefetching, setIsRefetching] = useState(false);
  const [activeDateRange, setActiveDateRange] = useState({ startDate: '', endDate: '' });

  const fetchAnalytics = useCallback(async (start: string, end: string, isRefresh = false) => {
    if (isRefresh) {
      setIsRefetching(true);
    } else {
      setIsLoading(true);
    }
    try {
      const [revRes, ordRes] = await Promise.all([
        supplierApi.getAnalyticsRevenue({ startDate: start, endDate: end }),
        supplierApi.getAnalyticsOrders({ startDate: start, endDate: end })
      ]);
      setRevenueData(revRes);
      setOrdersData(ordRes);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
      setIsRefetching(false);
    }
  }, []);

  const handleRefresh = useCallback(() => {
    if (activeDateRange.startDate && activeDateRange.endDate) {
      fetchAnalytics(activeDateRange.startDate, activeDateRange.endDate, true);
    }
  }, [activeDateRange, fetchAnalytics]);

  useEffect(() => {
    // Initial fetch for Last 7 days
    const range = getDateRangeForFilter('last7days');
    setActiveDateRange(range);
    fetchAnalytics(range.startDate, range.endDate);
  }, [fetchAnalytics]);

  return (
    <ScreenWrapper withBottomInset={false}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <SecondaryHeader
          title="Reports"
          onBack={() => navigation.goBack()}
          renderRight={() => (revenueData || ordersData) && !isLoading ? (
            <TouchableOpacity
              style={styles.filterBtn}
              onPress={() => setFilterVisible(true)}
            >
              <FilterIcon size={16} color={theme.colors.textPrimary} />
              <Text size={14} style={styles.filterText}>{selectedFilter}</Text>
              <Text size={12}>▼</Text>
            </TouchableOpacity>
          ) : null}
        />

        <View style={styles.tabs}>
          <TouchableOpacity
            onPress={() => setActiveTab('Revenue')}
            style={[styles.tab, activeTab === 'Revenue' && styles.activeTab]}
          >
            <Text style={[styles.tabText, activeTab === 'Revenue' && styles.activeTabText]}>Revenue</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('Orders')}
            style={[styles.tab, activeTab === 'Orders' && styles.activeTab]}
          >
            <Text style={[styles.tabText, activeTab === 'Orders' && styles.activeTabText]}>Orders</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              colors={[theme.colors.DeepGreen]}
              tintColor={theme.colors.DeepGreen}
            />
          }
        >
          {isLoading ? (
            <View style={{ marginTop: 40, alignItems: 'center' }}>
              <Loader inline visible={true} message="Fetching reports..." />
            </View>
          ) : activeTab === 'Revenue' ? (
            <>
              <RevenueStats theme={theme} data={revenueData} />
              <View style={styles.chartCard}>
                <View style={styles.chartHeader}>
                  <Text style={styles.chartTitle}>EARNINGS OVERVIEW</Text>
                  <Text style={styles.chartTotal}>TOTAL: <Text style={{ fontFamily: 'Poppins-SemiBold' }}>₹{revenueData?.analytics?.totalEarnings || 0}</Text></Text>
                </View>
                <LineChart theme={theme} data={revenueData} />
                <View style={styles.chartFooter}>
                  <Text style={styles.footerLabel}>Parts Earnings</Text>
                  <Text style={[styles.footerValue, { color: theme.colors.brandGreen }]}>₹{revenueData?.analytics?.totalEarnings || 0}</Text>
                </View>
              </View>
            </>
          ) : (
            <>
              <OrderStats theme={theme} data={ordersData} />
              <View style={styles.chartCard}>
                <View style={styles.completionHeader}>
                  <Text style={styles.completionTitle}>COMPLETION RATE</Text>
                  <Text style={styles.completionPercent}>
                    <Text style={{ color: theme.colors.brandGreen }}>{ordersData?.analytics?.completionPercentage || 0}%</Text> COMPLETED
                  </Text>
                </View>
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, { width: `${ordersData?.analytics?.completionPercentage || 0}%`, backgroundColor: theme.colors.greenBtn }]} />
                </View>
              </View>
              {(ordersData?.jobs?.length || 0) > 0 && (
                <>
                  <View style={styles.recentOrdersHeader}>
                    <Text style={styles.recentOrdersTitle}>Recent Orders</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('OrderHistory')}>
                      <Text style={styles.viewAll}>View All</Text>
                    </TouchableOpacity>
                  </View>
                  {ordersData.jobs.slice(0, 3).map((order: any, idx: number) => {
                    const partsSupplied = (order.partsSupplied || []).map((p: any) => `${p.name} (${p.quantity})`).join(', ');
                    const formattedOrder = {
                      id: order.partBookingReference || order.bookingReference || order.requestId || '',
                      status: order.status || 'unknown',
                      date: formatFullDateTime(order.date || order.createdAt) || 'N/A',

                      name: order.customerName || order.customer?.name || t('common.unknownCustomer', 'Unknown Customer'),
                      profilePhotoUrl: order.customerProfilePhotoUrl || order.customer?.profilePhotoUrl || null,
                      parts: partsSupplied || 'N/A',
                      amount: order.totalAmount || 0,
                    };
                    return <RecentOrderItem key={idx} item={formattedOrder} theme={theme} />;
                  })}
                </>
              )}
            </>
          )}
        </ScrollView>

        <HistoryFilterBottomSheet
          visible={filterVisible}
          onClose={() => setFilterVisible(false)}
          selectedFilter={selectedFilter}
          onSelect={(filter, dateRange, filterValue) => {
            setSelectedFilter(filter);
            setFilterVisible(false);
            const range = getDateRangeForFilter(filterValue || 'last30days', dateRange);
            fetchAnalytics(range.startDate, range.endDate);
          }}
        />
      </View>
    </ScreenWrapper>
  );
};

export default ReportsAnalyticsScreen;

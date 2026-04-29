import React, { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import styled from 'styled-components';

const ChartContainer = styled.div`
    width: 100%;
    height: 400px;
    margin-top: 20px;

     @media (max-width: 768px) {
    height: 300px; 
    overflow-x: auto;
    margin-top: 10px; 
}
`;

const CompareChartComponent = ({ selectedEmployeeName, employeeData }) => {
    const cacheData = JSON.parse(sessionStorage.getItem('BookingCard'));

    const colors = [
        "#8884d8", "#82ca9d", "#ff7300", "#ffbb28", "#8dd1e1", "#d0ed57", "#a4de6c", "#f45c42", "#6a4fb7"
    ];

    if (!employeeData || !selectedEmployeeName) return null;

    // console.log("cacheData", cacheData);

    const monthlyTotals = useMemo(() => {
        if (!cacheData || !cacheData.data || !selectedEmployeeName) {
            return [];
        }
    
        const selectedEmployeeNames = selectedEmployeeName.split(", ").map(name => name.toLowerCase());
    
        // Dynamically collect all unique months from selected employees
        const allMonthsSet = new Set();
        selectedEmployeeNames.forEach(employeeName => {
            const employeeKey = Object.keys(cacheData.data).find(
                key => key.toLowerCase() === employeeName.toLowerCase()
            );
            if (employeeKey) {
                const monthlyData = cacheData.data[employeeKey]?.monthlyTotals;
                if (monthlyData && typeof monthlyData === 'object') {
                    Object.keys(monthlyData).forEach(month => allMonthsSet.add(month));
                }
            }
        });
    
        const allMonths = Array.from(allMonthsSet).sort((a, b) => new Date(a) - new Date(b));
        const chartData = allMonths.map(month => ({ month }));
    
        selectedEmployeeNames.forEach(employeeName => {
            const employeeKey = Object.keys(cacheData.data).find(
                key => key.toLowerCase() === employeeName.toLowerCase()
            );
    
            if (employeeKey) {
                const employeeMonthlyData = cacheData.data[employeeKey];
                if (employeeMonthlyData.monthlyTotals && typeof employeeMonthlyData.monthlyTotals === 'object') {
                    allMonths.forEach((month, index) => {
                        const value = employeeMonthlyData.monthlyTotals[month];
                        if (value !== undefined) {
                            chartData[index][employeeKey.toLowerCase()] = value;
                        }
                    });
                }
            }
        });
    
        const filteredData = chartData.filter(dataPoint =>
            selectedEmployeeNames.some(name => dataPoint[name.toLowerCase()] !== undefined)
        );
    
        return filteredData;
    }, [cacheData, selectedEmployeeName]);
    
    const formatNumber = (num) => {
        return num ? num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "0";
    };    

    // console.log("monthlyTotals", monthlyTotals)

    const formattedMonthlyTotals = monthlyTotals.map((data) => ({
        ...data,
        Sales: formatNumber(Math.floor(data.Sales)),  
        Target: formatNumber(data.Target),              
    }));
    
    return (
        <ChartContainer>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    width={500}
                    height={300}
                    data={formattedMonthlyTotals}
                    margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => formatNumber(value)} />
                    <Tooltip formatter={(value) => formatNumber(Math.floor(value))} />
                    <Legend />

                    {/* Dynamically render bars for each selected employee */}
                    {selectedEmployeeName.split(", ").map((name, index) => (
                        <Bar
                            key={name}
                            dataKey={name.trim().toLowerCase()} // Ensure dataKey matches the processed name
                            fill={colors[index % colors.length]}  // Use the color array and loop if more than 8 employees
                            barSize={30}
                        />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
    );
};

export default CompareChartComponent;

package com.kodegas.employeecrud.service.impl;

import com.kodegas.employeecrud.dto.EmployeeRequest;
import com.kodegas.employeecrud.dto.EmployeeResponse;
import com.kodegas.employeecrud.exception.EmployeeAlreadyExistsException;
import com.kodegas.employeecrud.exception.EmployeeNotFoundException;
import com.kodegas.employeecrud.model.Employee;
import com.kodegas.employeecrud.repository.EmployeeRepository;
import com.kodegas.employeecrud.service.EmployeeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeServiceImpl(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public EmployeeResponse create(EmployeeRequest request) {
        String email = normalizeEmail(request.email());
        ensureEmailIsAvailable(email);

        Employee employee = new Employee(
                normalize(request.firstName()),
                normalize(request.lastName()),
                email
        );
        return EmployeeResponse.from(employeeRepository.save(employee));
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeResponse> findAll() {
        return employeeRepository.findAllByOrderByLastNameAscFirstNameAscIdAsc()
                .stream()
                .map(EmployeeResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeResponse findById(Long id) {
        return EmployeeResponse.from(findEmployee(id));
    }

    @Override
    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee employee = findEmployee(id);
        String email = normalizeEmail(request.email());
        if (employeeRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new EmployeeAlreadyExistsException(email);
        }

        employee.setFirstName(normalize(request.firstName()));
        employee.setLastName(normalize(request.lastName()));
        employee.setEmail(email);
        return EmployeeResponse.from(employeeRepository.save(employee));
    }

    @Override
    public void delete(Long id) {
        employeeRepository.delete(findEmployee(id));
    }

    private Employee findEmployee(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new EmployeeNotFoundException(id));
    }

    private void ensureEmailIsAvailable(String email) {
        if (employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new EmployeeAlreadyExistsException(email);
        }
    }

    private String normalize(String value) {
        return value.trim();
    }

    private String normalizeEmail(String email) {
        return normalize(email).toLowerCase(Locale.ROOT);
    }
}

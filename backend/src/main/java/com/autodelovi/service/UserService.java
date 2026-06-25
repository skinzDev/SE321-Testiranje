package com.autodelovi.service;

import com.autodelovi.dto.*;
import com.autodelovi.model.Role;
import com.autodelovi.model.User;
import com.autodelovi.repository.UserRepository;
import com.autodelovi.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Korisnik nije pronađen"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new RuntimeException("Pogrešna lozinka");
        }

        LoginResponse response = new LoginResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setRole(user.getRole());
        response.setToken(jwtUtil.generateToken(user));
        response.setMessage("Uspešna prijava");
        return response;
    }

    public LoginResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Korisničko ime je već zauzeto");
        }
        if (request.getEmail() != null && userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email adresa je već registrovana");
        }

        User user = User.builder()
                .username(request.getUsername())
                .password(request.getPassword())
                .email(request.getEmail())
                .phone(request.getPhone())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .address(request.getAddress())
                .role(Role.CLIENT)
                .build();

        user = userRepository.save(user);

        LoginResponse response = new LoginResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setRole(user.getRole());
        response.setToken(jwtUtil.generateToken(user));
        response.setMessage("Uspešna registracija");
        return response;
    }

    public User createEmployee(CreateEmployeeRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Korisničko ime je već zauzeto");
        }

        User employee = User.builder()
                .username(request.getUsername())
                .password(request.getPassword())
                .email(request.getEmail())
                .phone(request.getPhone())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .role(Role.EMPLOYEE)
                .build();

        return userRepository.save(employee);
    }

    public List<User> getEmployees() {
        return userRepository.findByRole(Role.EMPLOYEE);
    }

    public void deleteEmployee(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Zaposleni nije pronađen"));
        if (user.getRole() != Role.EMPLOYEE) {
            throw new RuntimeException("Korisnik nije zaposleni");
        }
        userRepository.delete(user);
    }
}
